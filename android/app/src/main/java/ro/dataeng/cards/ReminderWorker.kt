package ro.dataeng.cards

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import java.util.Calendar
import java.util.concurrent.TimeUnit

/** Memento zilnic (A7): o notificare la ora aleasă, care deschide aplicația pe ecranul Azi. */
class ReminderWorker(ctx: Context, params: WorkerParameters) : Worker(ctx, params) {
    override fun doWork(): Result {
        // 2.4.0: dacă azi aplicația a raportat 0 lucruri scadente, nu mai deranjăm.
        val (n, day) = due(applicationContext)
        if (day == today() && n == 0) return Result.success()
        show(applicationContext, if (day == today()) n else -1)
        return Result.success()
    }

    companion object {
        private const val CHANNEL = "daily"
        private const val WORK = "daily-reminder"
        private const val PREF = "reminderMinutes"
        private const val DUE = "dueCount"
        private const val DUE_DAY = "dueDay"

        fun today(): String = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(java.util.Date())

        fun setDue(ctx: Context, n: Int) {
            ctx.getSharedPreferences("decards", Context.MODE_PRIVATE).edit().putInt(DUE, n).putString(DUE_DAY, today()).apply()
        }

        fun due(ctx: Context): Pair<Int, String?> {
            val p = ctx.getSharedPreferences("decards", Context.MODE_PRIVATE)
            return Pair(p.getInt(DUE, -1), p.getString(DUE_DAY, null))
        }

        fun ensureChannel(ctx: Context) {
            if (Build.VERSION.SDK_INT >= 26) {
                val nm = ctx.getSystemService(NotificationManager::class.java)
                if (nm.getNotificationChannel(CHANNEL) == null) {
                    nm.createNotificationChannel(NotificationChannel(CHANNEL, "Memento zilnic", NotificationManager.IMPORTANCE_DEFAULT))
                }
            }
        }

        fun schedule(ctx: Context, minutesOfDay: Int) {
            ctx.getSharedPreferences("decards", Context.MODE_PRIVATE).edit().putInt(PREF, minutesOfDay).apply()
            val now = Calendar.getInstance()
            val next = Calendar.getInstance().apply {
                set(Calendar.HOUR_OF_DAY, minutesOfDay / 60); set(Calendar.MINUTE, minutesOfDay % 60)
                set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0)
                if (!after(now)) add(Calendar.DAY_OF_MONTH, 1)
            }
            val req = PeriodicWorkRequestBuilder<ReminderWorker>(24, TimeUnit.HOURS)
                .setInitialDelay(next.timeInMillis - now.timeInMillis, TimeUnit.MILLISECONDS)
                .build()
            WorkManager.getInstance(ctx).enqueueUniquePeriodicWork(WORK, ExistingPeriodicWorkPolicy.UPDATE, req)
        }

        fun cancel(ctx: Context) {
            ctx.getSharedPreferences("decards", Context.MODE_PRIVATE).edit().remove(PREF).apply()
            WorkManager.getInstance(ctx).cancelUniqueWork(WORK)
        }

        fun info(ctx: Context): String = ctx.getSharedPreferences("decards", Context.MODE_PRIVATE).getInt(PREF, -1).toString()

        /** due ≥ 0: câte lucruri au rămas azi; -1: necunoscut (aplicația n-a fost deschisă azi). */
        fun show(ctx: Context, due: Int = -1) {
            ensureChannel(ctx)
            if (Build.VERSION.SDK_INT >= 33 &&
                ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return
            val open = PendingIntent.getActivity(
                ctx, 0, Intent(ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
                PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
            )
            val n = NotificationCompat.Builder(ctx, CHANNEL)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle("DataEng Learn")
                .setContentText(
                    if (due > 0) "Mai ai $due de repetat azi · $due to review today"
                    else "E timpul pentru sesiunea de azi · Time for today's session"
                )
                .setContentIntent(open)
                .setAutoCancel(true)
                .build()
            NotificationManagerCompat.from(ctx).notify(1, n)
        }
    }
}
