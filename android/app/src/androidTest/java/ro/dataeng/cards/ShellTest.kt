package ro.dataeng.cards

import android.Manifest
import android.app.NotificationManager
import android.content.Context
import androidx.test.core.app.ActivityScenario
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.rule.GrantPermissionRule
import androidx.work.ListenableWorker
import androidx.work.testing.TestWorkerBuilder
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/**
 * Teste pe emulator pentru shell-ul Android (2.4.0, E1):
 * - progresul scris de pagină prin Android.save ajunge în SharedPreferences „decards”/„state”
 *   și e citit din nou la repornire (același loc ca în shell-ul vechi, deci actualizarea îl păstrează);
 * - butonul Înapoi de pe un ecran intern revine la Azi, fără să închidă aplicația;
 * - memento-ul: fără notificare când azi n-a rămas nimic, cu numărul rămas altfel;
 * - 2.10.1: dacă procesul WebView se oprește, aplicația reîncarcă pagina și nu se închide.
 */
@RunWith(AndroidJUnit4::class)
class ShellTest {
    @get:Rule
    val notifications: GrantPermissionRule =
        if (android.os.Build.VERSION.SDK_INT >= 33) GrantPermissionRule.grant(Manifest.permission.POST_NOTIFICATIONS)
        else GrantPermissionRule.grant()

    private val ctx: Context = ApplicationProvider.getApplicationContext()

    /** Rulează JS în WebView-ul activității și întoarce rezultatul (ca JSON). */
    private fun js(scenario: ActivityScenario<MainActivity>, code: String): String {
        var out = ""
        val done = CountDownLatch(1)
        scenario.onActivity { a -> a.web.evaluateJavascript(code) { r -> out = r ?: ""; done.countDown() } }
        assertTrue("JS fără răspuns: $code", done.await(30, TimeUnit.SECONDS))
        return out
    }

    /** Așteaptă până se încarcă aplicația (cards.js e mare; pe emulator poate dura). */
    private fun waitReady(scenario: ActivityScenario<MainActivity>) {
        val end = System.currentTimeMillis() + 180_000
        while (System.currentTimeMillis() < end) {
            if (js(scenario, "!!(window.DECARDS && window.DECARDS.state)") == "true") return
            Thread.sleep(1000)
        }
        throw AssertionError("aplicația nu s-a încărcat în 180 s")
    }

    @Test
    fun progresulSePastreazaLaRepornire() {
        ctx.getSharedPreferences("decards", Context.MODE_PRIVATE).edit().clear().commit()
        ActivityScenario.launch(MainActivity::class.java).use { s ->
            waitReady(s)
            js(s, "(function(){var D=window.DECARDS;D.state.settings.setup=true;D.state.learn.xp=77;D.save(true);return 1})()")
        }
        val saved = ctx.getSharedPreferences("decards", Context.MODE_PRIVATE).getString("state", null)
        assertTrue("starea nu a ajuns în SharedPreferences", saved != null && saved.contains("\"xp\":77"))
        ActivityScenario.launch(MainActivity::class.java).use { s ->
            waitReady(s)
            assertEquals("77", js(s, "window.DECARDS.state.learn.xp"))
        }
    }

    @Test
    fun inapoiRevineLaAzi() {
        ActivityScenario.launch(MainActivity::class.java).use { s ->
            waitReady(s)
            val toStats = "(function(){var D=window.DECARDS;D.state.settings.setup=true;var su=document.getElementById('setup');if(su)su.hidden=true;D.show('stats');return 1})()"
            // Diagnostic: aceeași funcție pe care o cheamă MainActivity la Înapoi, cu eroarea și starea ecranelor,
            // ca un eșec să spună de ce aplicația s-ar fi închis (onBackPressed a întors 0 sau a aruncat).
            val probe = "(function(){var ids=['setup','editor','modal','lab','lesson','study'],v={};ids.forEach(function(i){var e=document.getElementById(i);v[i]=e?(e.hidden?0:1):'-'});" +
                "var r;try{r=window.onBackPressed?window.onBackPressed():'lipsește'}catch(e){r='EROARE '+e}" +
                "return JSON.stringify({back:r,screen:window.DECARDS&&window.DECARDS.ui.screen,visible:v})})()"
            js(s, toStats)
            val diag = js(s, probe)
            js(s, toStats)
            val before = js(s, "window.DECARDS.ui.screen")
            s.onActivity { a -> a.onBackPressedDispatcher.onBackPressed() }
            // Înapoi e asincron (evaluateJavascript): așteaptă ecranul Azi, cel mult 30 s.
            val screen = waitFor(s, "window.DECARDS && window.DECARDS.ui.screen", "\"home\"", 30_000)
            assertEquals("ecran înainte: $before; diagnostic: $diag", "\"home\"", screen)
            var finishing = true
            s.onActivity { a -> finishing = a.isFinishing }
            assertFalse("Înapoi de pe un ecran intern nu trebuie să închidă aplicația", finishing)
        }
    }

    /** Repetă [code] până întoarce [want] sau trece [ms]; întoarce ultimul rezultat. */
    private fun waitFor(scenario: ActivityScenario<MainActivity>, code: String, want: String, ms: Long): String {
        val end = System.currentTimeMillis() + ms
        var last = js(scenario, code)
        while (last != want && System.currentTimeMillis() < end) { Thread.sleep(500); last = js(scenario, code) }
        return last
    }

    @Test
    fun procesulWebViewOpritReincarcaPagina() {
        ActivityScenario.launch(MainActivity::class.java).use { s ->
            waitReady(s)
            js(s, "(function(){var D=window.DECARDS;D.state.settings.setup=true;D.state.learn.xp=55;D.save(true);return 1})()")
            // oprește procesul de randare, ca la lipsa de memorie (chrome://crash e suportat de WebView pentru teste)
            var old: MainActivity? = null
            s.onActivity { a -> old = a; a.web.loadUrl("chrome://crash") }
            // Activitatea se recreează asincron. Până atunci, WebView-ul vechi e distrus și nu mai răspunde,
            // deci așteptăm întâi noua instanță și abia apoi întrebăm pagina.
            val end = System.currentTimeMillis() + 60_000
            var current: MainActivity? = old
            while (System.currentTimeMillis() < end) {
                // între distrugerea celei vechi și crearea celei noi, onActivity aruncă „Activity has been destroyed”
                try { s.onActivity { a -> current = a } } catch (e: RuntimeException) { current = old }
                if (current !== old && current?.isFinishing == false) break
                Thread.sleep(500)
            }
            assertTrue("activitatea nu a fost recreată după oprirea procesului WebView", current !== old)
            waitReady(s)
            var finishing = true
            s.onActivity { a -> finishing = a.isFinishing }
            assertFalse("oprirea procesului WebView nu trebuie să închidă aplicația", finishing)
            assertEquals("progresul salvat trebuie să rămână după reîncărcare", "55", js(s, "window.DECARDS.state.learn.xp"))
        }
    }

    /** Scrie sincron (commit) câte sunt scadente azi, ca nicio scriere asincronă să nu se strecoare înainte de doWork. */
    private fun dueNow(n: Int) {
        assertTrue(ctx.getSharedPreferences("decards", Context.MODE_PRIVATE).edit()
            .putInt("dueCount", n).putString("dueDay", ReminderWorker.today()).commit())
    }

    /** Notificările se publică asincron: așteaptă până la [ms] să apară (sau verifică după [ms] că n-au apărut). */
    private fun notifications(nm: NotificationManager, expectAny: Boolean, ms: Long = 5000) =
        run {
            val end = System.currentTimeMillis() + ms
            var shown = nm.activeNotifications
            while (System.currentTimeMillis() < end && shown.isNotEmpty() != expectAny) { Thread.sleep(200); shown = nm.activeNotifications }
            shown
        }

    @Test
    fun mementoulRespectaCeEScadent() {
        val nm = ctx.getSystemService(NotificationManager::class.java)
        nm.cancelAll()
        val worker = TestWorkerBuilder.from(ctx, ReminderWorker::class.java, Executors.newSingleThreadExecutor()).build()

        dueNow(0)
        assertEquals(ListenableWorker.Result.success(), worker.doWork())
        assertTrue("fără nimic scadent azi nu trebuie trimisă notificarea", notifications(nm, false, 1500).isEmpty())

        dueNow(5)
        val again = TestWorkerBuilder.from(ctx, ReminderWorker::class.java, Executors.newSingleThreadExecutor()).build()
        assertEquals(ListenableWorker.Result.success(), again.doWork())
        val shown = notifications(nm, true)
        assertTrue("cu 5 scadente trebuie să apară notificarea", shown.isNotEmpty())
        val text = shown[0].notification.extras.getCharSequence("android.text").toString()
        assertTrue("notificarea trebuie să spună câte sunt: $text", text.contains("5"))
        nm.cancelAll()
    }
}
