// Packages the Windows app: copies the built site (docs/) into desktop/app, wraps it with Electron,
// and gives Stage.exe its own icon and name. Then `makensis installer/installer.nsi` makes Stage-Setup.exe.
// Set ELECTRON_ZIP_DIR to a folder holding electron-v45.3.3-win32-x64.zip to build offline.
import { packager } from '@electron/packager';
import * as ResEdit from 'resedit';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = path.join(ROOT, 'desktop', 'app'), out = path.join(ROOT, 'installer', 'out');
if (!fs.existsSync(path.join(ROOT, 'docs', 'index.html'))) throw new Error('Run `npm run build` first');
fs.rmSync(app, { recursive: true, force: true }); fs.cpSync(path.join(ROOT, 'docs'), app, { recursive: true });
fs.rmSync(path.join(app, 'sw.js'), { force: true });
fs.rmSync(out, { recursive: true, force: true });
const [dir] = await packager({
  dir: path.join(ROOT, 'desktop'), out, name: 'Stage', executableName: 'Stage', platform: 'win32', arch: 'x64',
  electronVersion: '45.3.3', ...(process.env.ELECTRON_ZIP_DIR ? { electronZipDir: process.env.ELECTRON_ZIP_DIR } : {}),
  asar: false, overwrite: true, prune: true, quiet: true, appCopyright: 'Stage', appVersion: '2.0.0'
});
const exePath = path.join(dir, 'Stage.exe');
const exe = ResEdit.NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true });
const res = ResEdit.NtExecutableResource.from(exe);
const ico = ResEdit.Data.IconFile.from(fs.readFileSync(path.join(ROOT, 'assets', 'icons', 'stage.ico')));
const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, groups[0]?.id ?? 1, groups[0]?.lang ?? 1033, ico.icons.map(i => i.data));
const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0], langs = vi.getAllLanguagesForStringValues();
for (const l of langs) vi.setStringValues(l, { ProductName: 'Stage', FileDescription: 'Stage', CompanyName: 'Stage', OriginalFilename: 'Stage.exe', InternalName: 'Stage', LegalCopyright: 'Stage' });
vi.setFileVersion(2, 0, 0, 0, langs[0]?.lang ?? 1033); vi.setProductVersion(2, 0, 0, 0, langs[0]?.lang ?? 1033);
vi.outputToResourceEntries(res.entries); res.outputResource(exe);
fs.writeFileSync(exePath, Buffer.from(exe.generate()));
console.log('Packaged', dir);
