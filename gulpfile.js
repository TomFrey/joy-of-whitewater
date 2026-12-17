/* global require */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const gulp = require('gulp');
const browserSync = require('browser-sync').create();
const sass = require('gulp-sass')(require('sass'));
const fileInject = require('gulp-inject');
const clean = require('gulp-clean');
const sourcemaps = require('gulp-sourcemaps');
const uglify = require('gulp-uglify');
const rename = require('gulp-rename');
const babel = require('gulp-babel');
const concat = require('gulp-concat');
const replace = require('gulp-replace');
const cleanCss = require('gulp-clean-css');
const pump = require('pump');
const basicFtp = require('basic-ftp');

const configFile = require('./config.js');


/* Change your directory and settings here */
const settings = {
	publicDir: './src',
	sassDir: './src/scss',
	cssDir: './src/assets/css',
	jsDir: './src/assets/js'
};

/* Alle verwendeten JS Files, damit das eine JS File zusammengesetzt werden kann. */
const allFrontAppJsFiles = [
	'./node_modules/jquery/dist/jquery.js',
	'./node_modules/slick-carousel/slick/slick.js',
	'./node_modules/gsap/src/uncompressed/TweenMax.js',

	'./src/assets/js/util/imageConfig.js',
	'./src/assets/js/util/crypto.js',
	'./src/assets/js/util/globalConfig.js',
	'./src/assets/js/util/dates.js',
	'./src/assets/js/util/validator.js',
	'./src/assets/js/util/preloader.js',
	'./src/assets/js/util/pageConfig.js',
	'./src/assets/js/util/implementGoogleMaps.js',

	'./src/assets/js/renderGui/renderCourseDates.js',

	'./src/assets/js/services/ajaxService.js',
	'./src/assets/js/services/serverCalls.js',
	'./src/assets/js/services/courseDates.js',

	'./src/assets/js/guiControll/renderRegistrationConfirmation.js',
	'./src/assets/js/guiControll/renderHeader.js',
	'./src/assets/js/util/responsive.js',
	'./src/assets/js/guiControll/renderImageSlider.js',
	'./src/assets/js/guiControll/kanukursanmeldung.js',
	'./src/assets/js/renderGui/renderCourseSearchResults.js',
	'./src/assets/js/guiControll/courseSearch.js',
	'./src/assets/js/guiControll/navigation.js',
	'./src/assets/js/guiControll/youtubeVideoControl.js',
	'./src/assets/js/guiControll/imageCarousel.js',
	'./src/assets/js/guiControll/imageSlider.js',
	'./src/assets/js/guiControll/kontaktform.js',
	'./src/assets/js/guiControll/newsPage.js',
	
	'./src/assets/js/app.js',
	'./src/assets/js/ready.js'
];

/**
 * sass task, will compile the .SCSS files,
 * and handle the error through plumber and notify through system message.
 */
function compileScss(){
	return gulp.src(settings.sassDir + '/**/*.scss')
		.pipe(sass().on('error', sass.logError))
		.pipe(gulp.dest(settings.cssDir))
		.pipe(browserSync.stream());
}


/**
 * Setzt die html-Templates auf jeder Seite ein
 * Hört auf Änderungen in html Files im Ordner templates
 */
function injectHeaderAndFooter(){
	return gulp.src('./src/*.html')
		.pipe(fileInject(gulp.src(['./src/templates/header.html']), {
			starttag: '<!-- inject:htmlHeader -->',
			transform(filepath, file) {
				return file.contents.toString();
			}
		}))

		.pipe(fileInject(gulp.src(['./src/templates/head.html']), {
			starttag: '<!-- inject:htmlHead -->',
			transform(filepath, file) {
				return file.contents.toString();
			}
		}))

		.pipe(fileInject(gulp.src(['./src/templates/navigation.html']), {
			starttag: '<!-- inject:htmlNavigation -->',
			transform(filepath, file) {
				return file.contents.toString();
			}
		}))

		.pipe(fileInject(gulp.src(['./src/templates/footer.html']), {
			starttag: '<!-- inject:htmlFooter -->',
			transform(filepath, file) {
				return file.contents.toString();
			}
		}))
		.pipe(gulp.dest('src/'));
}


/**
 * Setzt die html-Templates auf jeder Seite ein
 * Hört auf Änderungen in html Files im Ordner templates
 */
function injectHeaderAndFooterIntoWildwasserReisen(){
	return gulp.src('./src/wildwasser-reisen/*.html')
		.pipe(fileInject(gulp.src(['./src/templates/header.html']), {
			starttag: '<!-- inject:htmlHeader -->',
			transform(filepath, file) {
				return file.contents.toString();
			}
		}))

		.pipe(fileInject(gulp.src(['./src/templates/head.html']), {
			starttag: '<!-- inject:htmlHead -->',
			transform(filepath, file) {
				return file.contents.toString();
			}
		}))

		.pipe(fileInject(gulp.src(['./src/templates/navigation.html']), {
			starttag: '<!-- inject:htmlNavigation -->',
			transform(filepath, file) {
				return file.contents.toString();
			}
		}))

		.pipe(fileInject(gulp.src(['./src/templates/footer.html']), {
			starttag: '<!-- inject:htmlFooter -->',
			transform(filepath, file) {
				return file.contents.toString();
			}
		}))
		.pipe(gulp.dest('src/wildwasser-reisen/'));
}


/**
 * Fügt alle .js Files aus dem Array allFrontAppJsFiles in einem File frontApp.js zusammen.
 * Und verkleinert die .js Files.
 * - Babel (ES6 zu ES5) braucht es, weil sonst der minifyer nicht geht, der versteht nur ES5.
 * - pump ist eine Alternative zu pipe, dank pump gibt's schlaue Fehlermeldungen.
 */
function minifyFrontJs(cb){
	pump([
		gulp.src(allFrontAppJsFiles),
		sourcemaps.init(),
		concat('frontApp.js'),
		replace('googleMapsApiKeyReplacedWithGulp',  configFile.config.googleMap.apiKey),
	 	babel({
			compact: false, // unterdrückt die Warnung 'The code generator has deoptimised the styling ... as it exceeds the max of'
			presets: 
			[
				[
					'@babel/env', 
					{debug: true}
				]
			]
		}),
		uglify(),
		rename('frontApp.min.js'),
		sourcemaps.write('./'),
		gulp.dest('src/assets/scripts')
	], cb);
}


/**
 * Löscht das dist
 */
function deleteDistFolder(){
	return gulp.src('dist', { read: false, allowEmpty: true })
		.pipe(clean());
}


/**
 * Macht fast das Gleiche, wie der Task 'minifyFrontJs',
 * aber hier wird für den produktiven Code kein Sourcemaps hinzugfügt.
 *
 * Fügt alle .js Files aus dem Array allFrontAppJsFiles in einem File frontApp.js zusammen.
 * Babel (ES6 zu ES5) braucht es, weil sonst der minifyer nicht geht, der versteht nur ES5.
 */
function minifyFrontJsForDist(cb){
	pump([
		gulp.src(allFrontAppJsFiles),
		concat('frontApp.js'),
		replace('googleMapsApiKeyReplacedWithGulp',  configFile.config.googleMap.apiKey),
		babel({
			compact: false, // unterdrückt die Warnung 'The code generator has deoptimised the styling ... as it exceeds the max of'
			presets: ['@babel/env']
		}),
		uglify(),
		rename('frontApp.min.js'),
		gulp.dest('src/assets/scripts')
	], cb);
}


/**
 * Minimiert die css Datei für's Frontend und schreibt sie in den 'dist' Ordner.
 */
function minifyCss(){
	return gulp.src('./src/assets/css/*.css')
		.pipe(cleanCss())
		.pipe(gulp.dest('dist/assets/css'));
}


/**
 * Kopiert die scripts/app.min.js Datei in den dist Ordner
 */
function copyFrontJs(){
	return gulp.src(['./src/assets/scripts/frontApp.min.js'])
		.pipe(gulp.dest('dist/assets/scripts'));
}


/**
 * Kopiert alle html Dateien in den dist Ordner, ausser den
 * html Dateien, die im templates Order liegen.
 */
function copyHTML(){
	return gulp.src(['./src/**/**/*.html', '!./src/templates/**/*.html', '!./src/assets/webServerConfig/**/*.html'])
		.pipe(gulp.dest('dist'));
}


/**
 * Kopiert alle xml (für das Sitemap) Dateien in den dist Ordner
 */
function copyXml(){
	return gulp.src(['./src/**/**/*.xml'])
		.pipe(gulp.dest('dist'));
}


/**
 * Kopiert die robots.txt und nicht die .htaccess Dateien in den dist Ordner
 */
function copyRobotsAndHtaccess(){
	return gulp.src(['./src/assets/webServerConfig/robots.txt', './src/assets/webServerConfig/.htaccess'])
		.pipe(gulp.dest('dist'));
}


/**
 * Kopiert die robotsForTestEnviroment.txt Datei ins dist Verzeichnis
 * und benennt sie robots.txt um.
 */
function copyRobotsForTestEnviroment(){
	return gulp.src(['./src/assets/webServerConfig/robotsForTestEnviroment.txt'])
		.pipe(rename('robots.txt'))
		.pipe(gulp.dest('dist'));
}


/**
 * Kopiert die Google Datei (welche die Inhaberschaft der Webseite bestätigt) in den dist Ordner
 */
function copyGoogleConfirmationFile(){
	return gulp.src(['./src/assets/webServerConfig/google6d6ea9eec37d2de0.html'])
		.pipe(gulp.dest('dist'));
}


/**
 * Kopiert alle Bilder und Icons in den dist Ordner
 */
function copyImages(){
	return gulp.src([
		'./src/assets/images/**/*.png',
		'./src/assets/images/**/*.svg',
		'./src/assets/images/**/*.gif',
		'./src/assets/images/**/*.webp',
		'./src/assets/images/**/*.jpg',
		'./src/assets/images/**/*.json'
	]).pipe(gulp.dest('dist/assets/images'));
}


/**
 * Kopiert alle Dateien aus dem api Ordner in den dist Ordner
 */
function copyApi(){
	return gulp.src(['./src/api/**/*.*'])
		.pipe(gulp.dest('dist/api'));
}


/**
 * Kopiert alle pdf die im Ordner 'kanukurse' liegen
 */
 function copyKanukursePdf(){
	return gulp.src(['./src/kanukurse/*.pdf'])
		.pipe(gulp.dest('dist/kanukurse'));
}


/**
 * Ersetzt username und passwort der DB
 */
function replaceProductionCredentials(){
	return gulp.src(['./src/api/database/DB.php'])
		.pipe(replace('rootuser', configFile.config.production.user))
		.pipe(replace('rootpw', configFile.config.production.pass))
		.pipe(gulp.dest('dist/api/database'));
}



async function deployWithBasicFtp(ftpConfig, ftpDestination, cacheFileName) {
	const isDryRun = process.argv.includes('--dry-run');
	const CONCURRENCY = 1; // 4 parallele Uploads (bei Server-Limits auf 2 oder 3 reduzieren)

	let cache = {};
	if (fs.existsSync(cacheFileName)) {
		cache = JSON.parse(fs.readFileSync(cacheFileName, 'utf8'));
	}

	// 1. Alle lokalen Dateien aus ./dist einsammeln & Hashes berechnen
	const localFiles = new Map();
	function walkLocal(dir) {
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			const fullPath = path.join(dir, entry.name);
			if (entry.isDirectory()) {
				walkLocal(fullPath);
			} else if (!entry.name.endsWith('.map')) {
				const relPath = path.relative('./dist', fullPath).replace(/\\/g, '/');
				const hash = crypto.createHash('md5').update(fs.readFileSync(fullPath)).digest('hex');
				localFiles.set(relPath, { fullPath, hash });
			}
		}
	}
	walkLocal('./dist');

	const baseDir = ftpDestination === '/' ? '' : ftpDestination.replace(/\/+$/, '');
	const ensuredDirs = new Set();

	// Hilfsfunktion: Neue FTP-Verbindung aufbauen
	async function createConnectedClient() {
		const c = new basicFtp.Client(30000); // 30 Sek. Timeout statt endlos hängen
		c.ftp.verbose = false;
		await c.access({
			host: ftpConfig.host,
			port: ftpConfig.port || 21,
			user: ftpConfig.user,
			password: ftpConfig.password,
			secure: ftpConfig.secure ?? false,
			secureOptions: { rejectUnauthorized: false }
		});
		return c;
	}

	// Hilfsfunktion: Ordner nur 1x pro Lauf auf dem Server prüfen/anlegen
	async function ensureRemoteDirOnce(client, remoteDir) {
		if (!remoteDir || remoteDir === '/' || ensuredDirs.has(remoteDir)) return;
		await client.ensureDir(remoteDir);
		await client.cd('/'); // Zurück ins Root, damit relative Pfade sauber bleiben
		ensuredDirs.add(remoteDir);
	}

	// Liste der zu ladenden Dateien filtern
	const filesToUpload = [];
	for (const [relPath, info] of localFiles.entries()) {
		if (cache[relPath] !== info.hash) {
			filesToUpload.push({ relPath, ...info });
		}
	}

	console.log(`Insgesamt ${localFiles.size} Dateien geprüft. Davon neu/geändert: ${filesToUpload.length}`);

	// 2. Paralleler Upload mit sofortiger Cache-Sicherung
	if (filesToUpload.length > 0) {
		let index = 0;
		let completed = 0;

		const workers = Array.from({ length: Math.min(CONCURRENCY, filesToUpload.length) }, async () => {
			let client = isDryRun ? null : await createConnectedClient();
			try {
				while (index < filesToUpload.length) {
					const file = filesToUpload[index++];
					const remotePath = `${baseDir}/${file.relPath}`;
					const remoteDir = path.posix.dirname(remotePath);

					if (isDryRun) {
						console.log('[DRY-RUN] Würde hochladen:', remotePath);
						continue;
					}

					let success = false;
					for (let attempt = 1; attempt <= 3 && !success; attempt++) {
						try {
							await ensureRemoteDirOnce(client, remoteDir);
							await client.uploadFrom(file.fullPath, remotePath);
							success = true;
						} catch (err) {
							console.warn(`Fehler bei ${remotePath} (Versuch ${attempt}/3): ${err.message}`);
							try { client.close(); } catch (_) {}
							if (attempt === 3) throw err;
							client = await createConnectedClient();
						}
					}

					// Fortschritt & Cache SOFORT speichern (damit bei Abbruch nichts verloren geht)
					cache[file.relPath] = file.hash;
					fs.writeFileSync(cacheFileName, JSON.stringify(cache, null, 2));
					completed++;
					console.log(`[${completed}/${filesToUpload.length}] Hochgeladen: ${remotePath}`);
				}
			} finally {
				if (client) client.close();
			}
		});

		await Promise.all(workers);
	} else {
		console.log('Keine neuen oder geänderten Dateien zum Hochladen.');
	}

	// 3. Verwaiste Dateien auf dem Server löschen (ohne .well-known)
	const cleanupClient = isDryRun ? null : await createConnectedClient();
	try {
		async function cleanRemoteDir(remoteDir, relDir = '') {
			if (isDryRun) return; // Im Dry-Run bei Erst-Sync optional überspringen oder wie bisher lassen
			const list = await cleanupClient.list(remoteDir || '/');
			for (const item of list) {
				if (item.name === '.' || item.name === '..') continue;
				if (relDir === '' && item.name === '.well-known') continue;

				const itemRelPath = relDir ? `${relDir}/${item.name}` : item.name;
				const itemRemotePath = `${remoteDir}/${item.name}`;

				if (item.isDirectory) {
					await cleanRemoteDir(itemRemotePath, itemRelPath);
					const localDirPath = path.join('./dist', itemRelPath);
					if (!fs.existsSync(localDirPath)) {
						console.log('Lösche leeren Ordner:', itemRemotePath);
						await cleanupClient.removeDir(itemRemotePath);
						delete cache[itemRelPath];
					}
				} else if (!localFiles.has(itemRelPath)) {
					console.log('Lösche Datei:', itemRemotePath);
					await cleanupClient.remove(itemRemotePath);
					delete cache[itemRelPath];
				}
			}
		}

		await cleanRemoteDir(baseDir || '/');

		if (!isDryRun) {
			fs.writeFileSync(cacheFileName, JSON.stringify(cache, null, 2));
		} else {
			console.log('[DRY-RUN] Prüfung abgeschlossen. Es wurde nichts verändert.');
		}
	} finally {
		if (cleanupClient) cleanupClient.close();
	}
}


/**
 * The run task, will launch browserSync and launch index.html files,
 * and watch the changes for html, sass and js files
 * and watching if a file in the template folder is changing and then insert the changes in all html files in app
 */
function run(done){
	// auf dem Port 8888 läuft das Backend
	browserSync.init({
		proxy: 'http://localhost:8888',
		open: false
	});

	//watch for changes in sass files
	gulp.watch(settings.sassDir + '/**/*.scss', gulp.series(compileScss));

	//watch for changes in html files
	gulp.watch([settings.publicDir + '/*.html', './src/app/**/*.html'])
		.on('change', browserSync.reload);

	//watch for changes in html templates
	gulp.watch('./src/templates/*.html', gulp.series(injectHeaderAndFooter));
	gulp.watch('./src/templates/*.html', gulp.series(injectHeaderAndFooterIntoWildwasserReisen));

	// Wartet auf Änderungen in einer .js Datei im Frontend Bereich
	gulp.watch([settings.jsDir + '/**/*.js'], gulp.series(minifyFrontJs))
		.on('change', browserSync.reload);
	done();
}

/**
 * Mit 'gulp' wird der Default Task gestartet, der in diesem
 * Fall unter anderm den 'run' Task startet.
 */
exports.default = gulp.series(gulp.parallel(compileScss,
											minifyFrontJs,
											injectHeaderAndFooter,
											injectHeaderAndFooterIntoWildwasserReisen),
								//replaceGoogleMapApiKey,
								run);

								
// Mit 'gulp build' wird das Projekte zusammengebaut und in den 'dist' Ordner gestellt.
function build(enviroment) {
	let building = gulp.series(deleteDistFolder,
		gulp.parallel(	minifyFrontJsForDist,
						compileScss),
		gulp.parallel(	minifyCss),
		gulp.parallel(	copyApi,
						copyHTML,
						copyFrontJs,
						copyImages,
						copyXml,
						copyRobotsAndHtaccess,
						copyGoogleConfirmationFile,
						copyKanukursePdf),
		replaceProductionCredentials);

	//Überschreibt robots.txt mit src/assets/webServerConfig/robotsForTestEnviroment.txt
	if (enviroment === 'toTestEnviroment') {
		building = gulp.series(building, copyRobotsForTestEnviroment);
	}
	return building;
};


exports.build = (cb) => build()(cb);


exports.deployToProduction = gulp.series(
	(cb) => build()(cb),
	() => deployWithBasicFtp(
		{
			host: 'joyofwhitewater.ch',
			user: configFile.config.ftp.user,
			password: configFile.config.ftp.pass,
			secure: true // falls dein Server unverschlüsseltes FTP nutzt: auf false setzen
		},
		'/httpdocs',
		'.deploy-cache-prod.json'
	)
);

exports.deployToTest = gulp.series(
	(cb) => build('toTestEnviroment')(cb),
	() => deployWithBasicFtp(
		{
			host: 'joyofwhitewater.mitlinxlernen.ch',
			user: configFile.config.testFtp.user,
			password: configFile.config.testFtp.pass,
			secure: true // falls dein Server unverschlüsseltes FTP nutzt: auf false setzen
		},
		'/',
		'.deploy-cache-test.json'
	)
);
