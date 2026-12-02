package id.reloka.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val RelokaBlue = Color(0xFF2563EB)
val RelokaBlueDark = Color(0xFF1D4ED8)
val RelokaAmber = Color(0xFFF59E0B)
val RelokaEmerald = Color(0xFF059669)
val RelokaBgLight = Color(0xFFF8FAFC)
val RelokaSlate = Color(0xFF0F172A)
val RelokaBgDark = Color(0xFF0B1120)
val RelokaSurfaceDark = Color(0xFF111827)
val RelokaCardDark = Color(0xFF1E293B)

private val LightColorScheme = lightColorScheme(
    primary = RelokaBlue,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFDBEAFE),
    onPrimaryContainer = RelokaBlueDark,
    secondary = RelokaAmber,
    onSecondary = Color(0xFF0F172A),
    secondaryContainer = Color(0xFFFEF3C7),
    onSecondaryContainer = Color(0xFF92400E),
    tertiary = RelokaEmerald,
    background = RelokaBgLight,
    onBackground = RelokaSlate,
    surface = Color.White,
    onSurface = RelokaSlate,
    surfaceVariant = Color(0xFFF1F5F9),
    onSurfaceVariant = Color(0xFF475569),
    outline = Color(0xFFE2E8F0)
)

private val DarkColorScheme = darkColorScheme(
    primary = Color(0xFF60A5FA),
    onPrimary = Color(0xFF0F172A),
    primaryContainer = Color(0xFF1E3A8A),
    onPrimaryContainer = Color(0xFFDBEAFE),
    secondary = RelokaAmber,
    onSecondary = Color(0xFF0F172A),
    secondaryContainer = Color(0xFF78350F),
    onSecondaryContainer = Color(0xFFFEF3C7),
    tertiary = Color(0xFF34D399),
    background = RelokaBgDark,
    onBackground = Color(0xFFF8FAFC),
    surface = RelokaSurfaceDark,
    onSurface = Color(0xFFF8FAFC),
    surfaceVariant = RelokaCardDark,
    onSurfaceVariant = Color(0xFFCBD5E1),
    outline = Color(0xFF334155)
)

private val RelokaTypography = Typography(
    titleLarge = TextStyle(fontWeight = FontWeight.ExtraBold, fontSize = 20.sp),
    titleMedium = TextStyle(fontWeight = FontWeight.Bold, fontSize = 16.sp),
    bodyMedium = TextStyle(fontWeight = FontWeight.Normal, fontSize = 14.sp),
    labelMedium = TextStyle(fontWeight = FontWeight.Bold, fontSize = 12.sp)
)

@Composable
fun RelokaTheme(
    darkTheme: Boolean = false,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme,
        typography = RelokaTypography,
        content = content
    )
}
