using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;

class SubStream : Stream {
    private readonly Stream _base;
    private readonly long _offset;
    private readonly long _length;
    private long _pos;

    public SubStream(Stream baseStream, long offset, long length) {
        _base = baseStream;
        _offset = offset;
        _length = length;
        _pos = 0;
        _base.Seek(_offset, SeekOrigin.Begin);
    }

    public override bool CanRead { get { return true; } }
    public override bool CanSeek { get { return true; } }
    public override bool CanWrite { get { return false; } }
    public override long Length { get { return _length; } }
    public override long Position {
        get { return _pos; }
        set { Seek(value, SeekOrigin.Begin); }
    }

    public override int Read(byte[] buffer, int offset, int count) {
        long rem = _length - _pos;
        if (rem <= 0) return 0;
        if (count > rem) count = (int)rem;
        _base.Seek(_offset + _pos, SeekOrigin.Begin);
        int read = _base.Read(buffer, offset, count);
        _pos += read;
        return read;
    }

    public override long Seek(long offset, SeekOrigin origin) {
        long target;
        if (origin == SeekOrigin.Begin) target = offset;
        else if (origin == SeekOrigin.Current) target = _pos + offset;
        else target = _length + offset;
        if (target < 0) target = 0;
        if (target > _length) target = _length;
        _pos = target;
        return _pos;
    }

    public override void Flush() {}
    public override void SetLength(long value) { throw new NotSupportedException(); }
    public override void Write(byte[] buffer, int offset, int count) { throw new NotSupportedException(); }
}

class SplashForm : Form {
    public ProgressBar Bar;
    public Label StatusLabel;

    public SplashForm() {
        Text = "Ares Hero";
        FormBorderStyle = FormBorderStyle.None;
        StartPosition = FormStartPosition.CenterScreen;
        Size = new Size(420, 150);
        BackColor = Color.FromArgb(22, 10, 36);
        TopMost = true;

        var title = new Label {
            Text = "ARES HERO",
            Font = new Font("Impact", 26, FontStyle.Italic | FontStyle.Bold),
            ForeColor = Color.FromArgb(255, 210, 63),
            AutoSize = false,
            TextAlign = ContentAlignment.MiddleCenter,
            Dock = DockStyle.Top,
            Height = 68,
            Padding = new Padding(0, 14, 0, 0)
        };

        StatusLabel = new Label {
            Text = "Preparando inicialização rápida (apenas na 1ª vez)...",
            Font = new Font("Segoe UI", 9.5f),
            ForeColor = Color.FromArgb(205, 187, 230),
            AutoSize = false,
            TextAlign = ContentAlignment.MiddleCenter,
            Location = new Point(20, 74),
            Size = new Size(380, 24)
        };

        Bar = new ProgressBar {
            Style = ProgressBarStyle.Continuous,
            Minimum = 0,
            Maximum = 100,
            Value = 0,
            Location = new Point(30, 106),
            Size = new Size(360, 18)
        };

        Controls.Add(title);
        Controls.Add(StatusLabel);
        Controls.Add(Bar);
    }

    protected override void OnPaint(PaintEventArgs e) {
        base.OnPaint(e);
        using (var pen = new Pen(Color.FromArgb(194, 36, 154), 3)) {
            e.Graphics.DrawRectangle(pen, 1, 1, Width - 3, Height - 3);
        }
    }
}

static class Program {
    // Footer format (32 bytes): [int64 zipOffset][16-byte ascii hash][8-byte ascii "ARESZIP1"]
    private const int FOOTER_SIZE = 32;
    private const string MAGIC = "ARESZIP1";

    [STAThread]
    static int Main(string[] args) {
        try {
            string exePath = Application.ExecutablePath;
            long zipOffset;
            long zipLen;
            string buildHash;

            using (var fs = new FileStream(exePath, FileMode.Open, FileAccess.Read, FileShare.Read)) {
                if (fs.Length < FOOTER_SIZE) return 1;
                fs.Seek(-FOOTER_SIZE, SeekOrigin.End);
                byte[] footer = new byte[FOOTER_SIZE];
                fs.Read(footer, 0, FOOTER_SIZE);
                string magic = Encoding.ASCII.GetString(footer, 24, 8);
                if (magic != MAGIC) {
                    MessageBox.Show("Pacote do Ares Hero inválido.", "Ares Hero", MessageBoxButtons.OK, MessageBoxIcon.Error);
                    return 1;
                }
                zipOffset = BitConverter.ToInt64(footer, 0);
                buildHash = Encoding.ASCII.GetString(footer, 8, 16).Trim();
                zipLen = fs.Length - FOOTER_SIZE - zipOffset;
            }

            string cacheRoot = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "AresHeroCache"
            );
            try {
                var cDrive = new DriveInfo(Path.GetPathRoot(cacheRoot));
                if (cDrive.AvailableFreeSpace < 3L * 1024 * 1024 * 1024 && Directory.Exists(@"D:\")) {
                    var dDrive = new DriveInfo(@"D:\");
                    if (dDrive.IsReady && dDrive.AvailableFreeSpace > 2L * 1024 * 1024 * 1024) {
                        cacheRoot = @"D:\AresHeroCache";
                    }
                }
            } catch {}
            string targetDir = Path.Combine(cacheRoot, buildHash);
            string readyFile = Path.Combine(targetDir, ".ready");
            string appExe = Path.Combine(targetDir, "Ares Hero.exe");

            if (!File.Exists(readyFile) || !File.Exists(appExe)) {
                Application.EnableVisualStyles();
                var splash = new SplashForm();
                Exception extractErr = null;

                splash.Shown += (s, e) => {
                    Task.Run(() => {
                        try {
                            Directory.CreateDirectory(cacheRoot);
                            string tmpDir = targetDir + ".tmp." + Process.GetCurrentProcess().Id;
                            if (Directory.Exists(tmpDir)) Directory.Delete(tmpDir, true);
                            Directory.CreateDirectory(tmpDir);

                            using (var fs = new FileStream(exePath, FileMode.Open, FileAccess.Read, FileShare.Read))
                            using (var sub = new SubStream(fs, zipOffset, zipLen))
                            using (var zip = new ZipArchive(sub, ZipArchiveMode.Read)) {
                                int total = zip.Entries.Count;
                                int done = 0;
                                int lastPct = -1;
                                foreach (var entry in zip.Entries) {
                                    string dest = Path.Combine(tmpDir, entry.FullName.Replace('/', '\\'));
                                    if (string.IsNullOrEmpty(entry.Name)) {
                                        Directory.CreateDirectory(dest);
                                    } else {
                                        string dir = Path.GetDirectoryName(dest);
                                        if (!string.IsNullOrEmpty(dir)) Directory.CreateDirectory(dir);
                                        entry.ExtractToFile(dest, true);
                                    }
                                    done++;
                                    int pct = total > 0 ? (done * 100) / total : 100;
                                    if (pct != lastPct) {
                                        lastPct = pct;
                                        try { splash.BeginInvoke((Action)(() => splash.Bar.Value = Math.Min(100, pct))); } catch {}
                                    }
                                }
                            }

                            File.WriteAllText(Path.Combine(tmpDir, ".ready"), buildHash);
                            if (Directory.Exists(targetDir)) {
                                try { Directory.Delete(targetDir, true); } catch {}
                            }
                            if (!Directory.Exists(targetDir)) {
                                Directory.Move(tmpDir, targetDir);
                            } else {
                                try { Directory.Delete(tmpDir, true); } catch {}
                            }

                            // Clean older cached builds
                            foreach (var dir in Directory.GetDirectories(cacheRoot)) {
                                string name = Path.GetFileName(dir);
                                if (!string.Equals(name, buildHash, StringComparison.OrdinalIgnoreCase) && !name.Contains(".tmp.")) {
                                    try { Directory.Delete(dir, true); } catch {}
                                }
                            }
                        } catch (Exception ex) {
                            extractErr = ex;
                        } finally {
                            try { splash.BeginInvoke((Action)(() => splash.Close())); } catch {}
                        }
                    });
                };

                Application.Run(splash);

                if (extractErr != null) {
                    MessageBox.Show("Erro ao preparar o Ares Hero:\n" + extractErr.Message, "Ares Hero", MessageBoxButtons.OK, MessageBoxIcon.Error);
                    return 1;
                }
            }

            var psi = new ProcessStartInfo {
                FileName = appExe,
                WorkingDirectory = targetDir,
                UseShellExecute = false
            };
            if (args != null && args.Length > 0) {
                var sb = new StringBuilder();
                foreach (var a in args) {
                    if (sb.Length > 0) sb.Append(' ');
                    sb.Append('"').Append(a.Replace("\"", "\\\"")).Append('"');
                }
                psi.Arguments = sb.ToString();
            }
            Process.Start(psi);
            return 0;
        } catch (Exception ex) {
            MessageBox.Show("Erro ao iniciar o Ares Hero:\n" + ex.Message, "Ares Hero", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }
}
