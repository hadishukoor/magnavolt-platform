using System;
using System.IO;
using System.Reflection;
using QuestPDF.Drawing;

namespace Magnavolt.Infrastructure.Pdf;

public static class PdfFontInitializer
{
    private static bool _initialized;
    private static readonly object _lock = new();

    public static void InitializeFonts()
    {
        if (_initialized) return;

        lock (_lock)
        {
            if (_initialized) return;

            var assembly = typeof(PdfFontInitializer).Assembly;
            var fontResourceNames = new[]
            {
                "Magnavolt.Infrastructure.Fonts.NotoSans-Regular.ttf",
                "Magnavolt.Infrastructure.Fonts.NotoSans-Bold.ttf",
                "Magnavolt.Infrastructure.Fonts.NotoSansArabic-Regular.ttf",
                "Magnavolt.Infrastructure.Fonts.NotoSansArabic-Bold.ttf"
            };

            foreach (var resourceName in fontResourceNames)
            {
                using var stream = assembly.GetManifestResourceStream(resourceName);
                if (stream != null)
                {
                    FontManager.RegisterFont(stream);
                }
            }

            _initialized = true;
        }
    }
}
