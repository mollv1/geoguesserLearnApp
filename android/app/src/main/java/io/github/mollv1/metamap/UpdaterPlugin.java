package io.github.mollv1.metamap;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import androidx.core.content.FileProvider;
import androidx.core.content.pm.PackageInfoCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Lädt ein neues APK von den Releases und übergibt es dem Installer von Android. Der fragt immer selbst nochmals nach. */
@CapacitorPlugin(name = "Updater")
public class UpdaterPlugin extends Plugin {

    private static final String SOURCE = "https://github.com/mollv1/";
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private volatile boolean cancelled = false;

    private File apk() {
        return new File(getContext().getCacheDir(), "update.apk");
    }

    @Override
    public void load() {
        // Nach dem Update braucht es die Datei nicht mehr.
        worker.execute(() -> {
            if (apk().exists() && !isUpdate(apk())) apk().delete();
        });
    }

    @Override
    protected void handleOnDestroy() {
        cancelled = true;
        worker.shutdown();
    }

    @PluginMethod
    public void download(PluginCall call) {
        String url = call.getString("url", "");
        String sha256 = call.getString("sha256", "");
        if (!url.startsWith(SOURCE) || !sha256.matches("[0-9a-f]{64}")) {
            call.reject("Ungültige Quelle");
            return;
        }
        cancelled = false;
        worker.execute(() -> {
            File part = new File(getContext().getCacheDir(), "update.part");
            try {
                if (!apk().exists() || !sha256.equals(hash(apk()))) {
                    fetch(url, part);
                    if (!sha256.equals(hash(part))) throw new IOException("Prüfsumme stimmt nicht");
                    if (!isUpdate(part)) throw new IOException("Kein Update für diese App");
                    apk().delete();
                    if (!part.renameTo(apk())) throw new IOException("Datei nicht gespeichert");
                }
                call.resolve();
            } catch (Exception e) {
                call.reject(e.getMessage(), e);
            } finally {
                part.delete();
            }
        });
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        cancelled = true;
        call.resolve();
    }

    /** Fehlt die Erlaubnis für unbekannte Apps, fragt der Installer von Android selbst danach. */
    @PluginMethod
    public void install(PluginCall call) {
        if (!apk().exists()) {
            call.reject("Keine Datei");
            return;
        }
        Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", apk());
        Intent intent = new Intent(Intent.ACTION_VIEW)
            .setDataAndType(uri, "application/vnd.android.package-archive")
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try {
            getActivity().startActivity(intent);
            call.resolve();
        } catch (ActivityNotFoundException | SecurityException e) {
            call.reject(e.getMessage(), e);
        }
    }

    private void fetch(String url, File target) throws IOException {
        HttpURLConnection connection = (HttpURLConnection) new URL(url).openConnection();
        connection.setConnectTimeout(15000);
        connection.setReadTimeout(30000);
        try {
            if (connection.getResponseCode() != 200) throw new IOException("HTTP " + connection.getResponseCode());
            long total = connection.getContentLengthLong();
            long done = 0;
            int shown = -1;
            try (InputStream in = connection.getInputStream(); OutputStream out = new FileOutputStream(target)) {
                byte[] buffer = new byte[65536];
                for (int n; (n = in.read(buffer)) > 0; ) {
                    if (cancelled) throw new IOException("Abgebrochen");
                    out.write(buffer, 0, n);
                    done += n;
                    int percent = total > 0 ? (int) ((done * 100) / total) : 0;
                    if (percent != shown) {
                        shown = percent;
                        notifyListeners("progress", new JSObject().put("percent", percent));
                    }
                }
            }
        } finally {
            connection.disconnect();
        }
    }

    private static String hash(File file) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new FileInputStream(file)) {
            byte[] buffer = new byte[65536];
            for (int n; (n = in.read(buffer)) > 0; ) digest.update(buffer, 0, n);
        }
        StringBuilder hex = new StringBuilder();
        for (byte b : digest.digest()) hex.append(String.format("%02x", b));
        return hex.toString();
    }

    private boolean isUpdate(File file) {
        try {
            PackageInfo info = getContext().getPackageManager().getPackageArchiveInfo(file.getPath(), 0);
            PackageInfo own = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
            return info != null && own.packageName.equals(info.packageName) && PackageInfoCompat.getLongVersionCode(info) > PackageInfoCompat.getLongVersionCode(own);
        } catch (Exception e) {
            return false;
        }
    }
}
