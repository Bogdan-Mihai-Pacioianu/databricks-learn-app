package ro.dataeng.cards

import android.Manifest
import android.annotation.SuppressLint
import android.content.ClipData
import android.content.ClipboardManager
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.util.Log
import android.view.View
import android.view.ViewGroup
import android.view.WindowInsets
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.annotation.RequiresApi
import androidx.core.content.ContextCompat
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Shell-ul Android al aplicației (A7, 2.0.0).
 *
 * Compatibil cu shell-ul vechi: progresul stă în SharedPreferences „decards”, cheia „state”, iar interfața JS
 * se numește tot „Android” (load, save, toast, exportBackup, importBackup, copiaza, setDark). Ce aduce în plus:
 * - fișierele se servesc prin WebViewAssetLoader (https://appassets.androidplatform.net), deci Python poate rula
 *   într-un Web Worker care se oprește la timeout;
 * - butonul Înapoi pe OnBackPressedCallback (mecanismul nou, cu gestul predictiv);
 * - memento zilnic cu WorkManager (setReminder / reminderInfo);
 * - 2.10.1: dacă procesul WebView se oprește (de exemplu din lipsă de memorie), pagina se reîncarcă,
 *   în loc ca Android să închidă aplicația; Înapoi închide aplicația doar când pagina răspunde explicit „nimic de închis”.
 */
class MainActivity : ComponentActivity() {
    companion object {
        private const val TAG = "DataEngLearn"
        /** Momentele în care procesul WebView s-a oprit, ca să nu repornim pagina la nesfârșit. */
        private val renderRestarts = mutableListOf<Long>()
    }

    internal lateinit var web: WebView
    private lateinit var prefs: SharedPreferences
    private var pageReady = false
    private var lastInsets: String? = null

    private val assetLoader by lazy {
        WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
    }

    private val openDocument = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) importFrom(uri)
    }
    private val askNotifications = registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        if (!granted) toast("Fără permisiunea de notificări, memento-ul nu poate apărea.")
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        prefs = getSharedPreferences("decards", Context.MODE_PRIVATE)
        web = WebView(this)
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            // 2.6.0: fără zoom; mărimea textului se alege din Setări
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            textZoom = 100
        }
        web.overScrollMode = View.OVER_SCROLL_NEVER
        web.isVerticalScrollBarEnabled = false
        web.isHorizontalScrollBarEnabled = false
        web.addJavascriptInterface(Bridge(), "Android")
        web.webChromeClient = WebChromeClient()
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                assetLoader.shouldInterceptRequest(request.url)

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                openOutside(request.url)

            override fun onPageFinished(view: WebView, url: String) {
                pageReady = true
                pushInsets()
            }

            // Fără această tratare, oprirea procesului WebView închide toată aplicația (API 26+; înainte nu e apelată).
            @RequiresApi(Build.VERSION_CODES.O)
            override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                Log.w(TAG, "procesul WebView s-a oprit (crash=" + detail.didCrash() + "); reîncarc pagina")
                pageReady = false
                (view.parent as? ViewGroup)?.removeView(view)
                view.destroy()
                val now = System.currentTimeMillis()
                renderRestarts.removeAll { now - it > 60_000 }
                renderRestarts.add(now)
                if (renderRestarts.size > 3) {
                    // pagina cade din nou imediat după repornire: nu o luăm la nesfârșit de la capăt
                    toast("Aplicația nu se poate încărca. Repornește telefonul și încearcă din nou.")
                    finish()
                } else recreate()
                return true
            }
        }
        web.setOnApplyWindowInsetsListener { _, insets -> onInsets(insets); insets }
        setContentView(web)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                web.evaluateJavascript(
                    "(function(){try{return window.onBackPressed&&window.onBackPressed()?1:0}catch(e){return 0}})()"
                ) { r ->
                    // „0”: pagina spune că nu mai e nimic de închis. Fără răspuns (pagina se reîncarcă sau
                    // procesul ei s-a oprit) aplicația rămâne deschisă: altfel s-ar închide la un Înapoi obișnuit.
                    if (r == "0") finish()
                    else if (r != "1") Log.w(TAG, "Înapoi fără răspuns de la pagină: $r")
                }
            }
        })

        web.loadUrl("https://appassets.androidplatform.net/assets/index.html")
        ReminderWorker.ensureChannel(this)
    }

    /** Linkurile http(s) din afara aplicației se deschid în browser. */
    private fun openOutside(uri: Uri?): Boolean {
        if (uri == null) return false
        if (uri.host == "appassets.androidplatform.net") return false
        if (uri.scheme == "http" || uri.scheme == "https") {
            try {
                startActivity(Intent(Intent.ACTION_VIEW, uri).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            } catch (e: Exception) {
                toast("Nu pot deschide linkul.")
            }
            return true
        }
        return false
    }

    /** Marginile sigure (bare de sistem, decupaj, tastatură) trimise paginii în px CSS, ca în shell-ul vechi. */
    private fun onInsets(i: WindowInsets) {
        val d = resources.displayMetrics.density.takeIf { it > 0 } ?: 1f
        val l: Int; val t: Int; val r: Int; val b: Int; val ime: Int
        if (Build.VERSION.SDK_INT >= 30) {
            val s = i.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout())
            l = s.left; t = s.top; r = s.right; b = s.bottom
            ime = maxOf(0, i.getInsets(WindowInsets.Type.ime()).bottom - s.bottom)
        } else {
            @Suppress("DEPRECATION")
            run {
                l = i.stableInsetLeft; t = i.stableInsetTop; r = i.stableInsetRight; b = i.stableInsetBottom
                ime = maxOf(0, i.systemWindowInsetBottom - b)
            }
        }
        lastInsets = String.format(Locale.US, "%.1f,%.1f,%.1f,%.1f,%.1f", l / d, t / d, r / d, b / d, ime / d)
        pushInsets()
    }

    private fun pushInsets() {
        val v = lastInsets ?: return
        if (!pageReady) return
        web.evaluateJavascript("window.__setInsets && window.__setInsets(" + JSONObject.quote(v) + ")", null)
    }

    private fun applyBarAppearance(dark: Boolean) {
        if (Build.VERSION.SDK_INT >= 30) {
            val c = window.insetsController ?: return
            val light = android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS or
                android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
            c.setSystemBarsAppearance(if (dark) 0 else light, light)
        } else {
            @Suppress("DEPRECATION")
            val f = window.decorView.systemUiVisibility
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility = if (dark) f and 8208.inv() else f or 8208
        }
    }

    private fun toast(msg: String) = runOnUiThread { Toast.makeText(this, msg, Toast.LENGTH_SHORT).show() }

    private fun importFrom(uri: Uri) {
        try {
            contentResolver.openInputStream(uri)?.use { input ->
                val out = ByteArrayOutputStream(); val buf = ByteArray(8192); var total = 0
                while (true) {
                    val n = input.read(buf); if (n <= 0) break
                    total += n
                    if (total > 20 * 1024 * 1024) { toast("Fișier prea mare. Limita este 20 MiB."); return }
                    out.write(buf, 0, n)
                }
                val json = String(out.toByteArray(), Charsets.UTF_8)
                runOnUiThread { web.evaluateJavascript("window.onImport(" + JSONObject.quote(json) + ")", null) }
            }
        } catch (e: Exception) {
            toast("Import eșuat: " + e.message)
        }
    }

    inner class Bridge {
        @JavascriptInterface fun load(): String? = prefs.getString("state", null)

        @JavascriptInterface fun save(s: String): Boolean = prefs.edit().putString("state", s).commit()

        @JavascriptInterface fun toast(msg: String) = this@MainActivity.toast(msg)

        @JavascriptInterface fun setDark(dark: Boolean) = runOnUiThread { applyBarAppearance(dark) }

        @JavascriptInterface fun copiaza(text: String?): Boolean {
            if (text.isNullOrEmpty()) return false
            val cm = getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager ?: return false
            cm.setPrimaryClip(ClipData.newPlainText("DataEng Learn", text))
            return true
        }

        @JavascriptInterface fun importBackup() = runOnUiThread {
            try { openDocument.launch(arrayOf("*/*")) } catch (e: Exception) { toast("Nu pot deschide selectorul de fișiere.") }
        }

        @JavascriptInterface fun exportBackup(json: String): String {
            val name = "decards-backup-" + SimpleDateFormat("yyyyMMdd-HHmm", Locale.US).format(Date()) + ".json"
            return try {
                if (Build.VERSION.SDK_INT < 29) {
                    val dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS)?.apply { mkdirs() }
                    val f = File(dir, name)
                    FileOutputStream(f).use { it.write(json.toByteArray(Charsets.UTF_8)) }
                    "Salvat: " + f.absolutePath
                } else {
                    val v = ContentValues().apply {
                        put(MediaStore.MediaColumns.DISPLAY_NAME, name)
                        put(MediaStore.MediaColumns.MIME_TYPE, "application/json")
                        put(MediaStore.MediaColumns.IS_PENDING, 1)
                    }
                    val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v)
                        ?: return "Export eșuat: nu pot crea fișierul."
                    contentResolver.openOutputStream(uri)?.use { it.write(json.toByteArray(Charsets.UTF_8)) }
                    v.clear(); v.put(MediaStore.MediaColumns.IS_PENDING, 0)
                    contentResolver.update(uri, v, null, null)
                    "Salvat în Download/$name"
                }
            } catch (e: Exception) {
                "Export eșuat: " + e.message
            }
        }

        /** Memento zilnic la ora aleasă (minutul zilei), sau oprit cu minutes < 0. */
        @JavascriptInterface fun setReminder(minutes: Int): Boolean {
            if (minutes < 0) { ReminderWorker.cancel(this@MainActivity); return true }
            if (Build.VERSION.SDK_INT >= 33 &&
                ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                runOnUiThread { askNotifications.launch(Manifest.permission.POST_NOTIFICATIONS) }
            }
            ReminderWorker.schedule(this@MainActivity, minutes)
            return true
        }

        @JavascriptInterface fun reminderInfo(): String = ReminderWorker.info(this@MainActivity)

        /** Câte lucruri sunt scadente azi (calculat de pagină la afișarea ecranului Azi). */
        @JavascriptInterface fun setDue(n: Int) = ReminderWorker.setDue(this@MainActivity, n)

        @JavascriptInterface fun shellVersion(): String = "2"
    }
}
