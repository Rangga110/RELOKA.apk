package id.reloka.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import id.reloka.app.model.MalangLocation
import id.reloka.app.model.OrderStatus
import id.reloka.app.ui.theme.RelokaAmber
import id.reloka.app.ui.theme.RelokaBlue
import id.reloka.app.ui.theme.RelokaSlate

@Composable
fun MalangRouteMapCanvas(
    pickup: MalangLocation,
    dropoff: MalangLocation,
    distanceKm: Double,
    durationMin: Int,
    trackingStatus: OrderStatus? = null,
    modifier: Modifier = Modifier
) {
    val mapBg = MaterialTheme.colorScheme.surfaceVariant
    val borderColor = MaterialTheme.colorScheme.outlineVariant
    val labelSurface = MaterialTheme.colorScheme.surface.copy(alpha = 0.94f)
    val labelText = MaterialTheme.colorScheme.onSurface

    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(176.dp)
            .clip(RoundedCornerShape(16.dp))
            .background(mapBg)
            .border(1.dp, borderColor, RoundedCornerShape(16.dp))
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val sx = size.width / 340f
            val sy = size.height / 200f

            // Grid
            val gridStep = 24f * sx
            var gx = 0f
            while (gx < size.width) {
                drawLine(borderColor, Offset(gx, 0f), Offset(gx, size.height), strokeWidth = 1f)
                gx += gridStep
            }
            var gy = 0f
            while (gy < size.height) {
                drawLine(borderColor, Offset(0f, gy), Offset(size.width, gy), strokeWidth = 1f)
                gy += gridStep
            }

            // Sungai Brantas
            val riverPath = Path().apply {
                moveTo(35f * sx, 0f)
                cubicTo(75f * sx, 55f * sy, 130f * sx, 70f * sy, 155f * sx, 110f * sy)
                cubicTo(175f * sx, 142f * sy, 162f * sx, 175f * sy, 192f * sx, 200f * sy)
            }
            drawPath(riverPath, Color(0xFFBAE6FD).copy(alpha = 0.65f), style = Stroke(width = 9f * sx, cap = StrokeCap.Round))

            // Arterial roads Malang
            val roadColor = Color.White.copy(alpha = 0.75f)
            drawLine(roadColor, Offset(40f * sx, 42f * sy), Offset(320f * sx, 40f * sy), strokeWidth = 5f * sx)
            drawLine(roadColor, Offset(52f * sx, 44f * sy), Offset(132f * sx, 200f * sy), strokeWidth = 4.5f * sx)
            drawLine(roadColor, Offset(132f * sx, 94f * sy), Offset(335f * sx, 128f * sy), strokeWidth = 5f * sx)
            drawLine(roadColor, Offset(236f * sx, 56f * sy), Offset(152f * sx, 195f * sy), strokeWidth = 4f * sx)

            // Route Bezier
            val px = pickup.mapX * sx
            val py = pickup.mapY * sy
            val dx = dropoff.mapX * sx
            val dy = dropoff.mapY * sy
            val ctrlX = (px + dx) / 2f - (dy - py) * 0.18f
            val ctrlY = (py + dy) / 2f + (dx - px) * 0.14f

            val routePath = Path().apply {
                moveTo(px, py)
                quadraticTo(ctrlX, ctrlY, dx, dy)
            }

            drawPath(
                routePath,
                color = Color(0xFF93C5FD).copy(alpha = 0.5f),
                style = Stroke(width = 7f * sx, cap = StrokeCap.Round)
            )
            drawPath(
                routePath,
                color = RelokaBlue,
                style = Stroke(
                    width = 3.5f * sx,
                    cap = StrokeCap.Round,
                    pathEffect = if (trackingStatus == null) PathEffect.dashPathEffect(floatArrayOf(14f, 10f)) else null
                )
            )

            // Pickup Pin
            drawCircle(Color.White, radius = 9f * sx, center = Offset(px, py))
            drawCircle(RelokaBlue, radius = 6f * sx, center = Offset(px, py))

            // Dropoff Pin
            drawCircle(Color.White, radius = 9f * sx, center = Offset(dx, dy))
            drawCircle(RelokaAmber, radius = 6f * sx, center = Offset(dx, dy))

            // Live Driver Vehicle
            val t = when (trackingStatus) {
                OrderStatus.PICKUP -> 0.15f
                OrderStatus.LOADING -> 0.05f
                OrderStatus.TRANSIT -> 0.62f
                OrderStatus.COMPLETED -> 1f
                else -> -1f
            }
            if (t >= 0f) {
                val vx = (1 - t) * (1 - t) * px + 2 * (1 - t) * t * ctrlX + t * t * dx
                val vy = (1 - t) * (1 - t) * py + 2 * (1 - t) * t * ctrlY + t * t * dy
                drawCircle(RelokaBlue.copy(alpha = 0.25f), radius = 14f * sx, center = Offset(vx, vy))
                drawCircle(RelokaBlue, radius = 7.5f * sx, center = Offset(vx, vy))
                drawCircle(Color.White, radius = 3f * sx, center = Offset(vx, vy))
            }
        }

        Surface(
            modifier = Modifier
                .align(Alignment.TopStart)
                .padding(10.dp),
            shape = RoundedCornerShape(8.dp),
            color = labelSurface
        ) {
            Text(
                text = "Kota Malang, Jawa Timur",
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold,
                color = labelText,
                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
            )
        }

        Surface(
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .padding(10.dp),
            shape = RoundedCornerShape(10.dp),
            color = RelokaSlate.copy(alpha = 0.92f)
        ) {
            Text(
                text = "$distanceKm km · ~$durationMin mnt",
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = RelokaAmber,
                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
            )
        }
    }
}
