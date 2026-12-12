// eslint-disable-next-line no-unused-vars
const CourseDates = (function (RenderCourseDates, Dates) {
	let coursesFromStaticStorage;

	function getCoursesFromStaticStorage(){
		return coursesFromStaticStorage;
	}


	function getPricePerPerson (course, prices){
		let match = false;
		let pricePerPersonArray = [];

		prices.forEach((price) => {
			if (course.id === price.kursId) {
				match = true;
				const pricePerPerson = {};
				pricePerPerson.numberOfPerson = price.anzahlPersonen;
				pricePerPerson.price = price.preis;
				pricePerPersonArray.push(pricePerPerson);
			}
		});

		if (match) {
			//console.log('pricePerPersonArray -> '+ JSON.stringify(pricePerPersonArray));
			return pricePerPersonArray;
		}
		return null;
	}


	/**
	 * Sucht aus allen Bildern, das Bild, dass zu diesem Kurs gehört und liefert die Details zurück.
	 * 
	 * @param {*} courseImageId -> die Id des Bildes, dass zu diesem Kurs gehört
	 * @param {*} images        -> alle Bilder die zu einem Kurs gehören
	 * @returns 
	 */
	function getImageDetailsForACourse (courseImageId, images){
		return images.find((img) => img.id === courseImageId);
	}


	function init() {
		const promise = new Promise((resolve, reject) => {

			// alle Kursdaten lesen
			Promise.all([Service.call('GET', '/api/kurse.php'), Service.call('GET', '/api/preise.php'), Service.call('GET', '/api/bilder.php')])
			//Promise.all([Service.call('GET', '/api/kurse.php'), Service.call('GET', '/api/preise.php')])
			.then((values) => {
				const courses = values[0];
				const prices = values[1];
				const imageForCourses = values[2];
				
				
				courses.forEach((course) => {
					// Datum vom Format yyyy-mm-dd ins Format yyyy/mm/dd konvertieren
					course.vonDatum = Dates.convertToAllBrowsersReadableDate(course.vonDatum);
					course.bisDatum = Dates.convertToAllBrowsersReadableDate(course.bisDatum);

					// Array mit 'Preis pro Person' erstellen
					let pricePerPersonArray = getPricePerPerson(course, prices);
					if(pricePerPersonArray){
						course.preisKurs = pricePerPersonArray;
					}

					// Objekt erstellen mit den Daten des Bildes (z.B. Pfad, Alt, Title ...), dass zu einem Kurs gehört
					if (course.bildId !== null && 
						course.bildId !== undefined && 
						course.bildId !== ''){
							const imageDetailObject = getImageDetailsForACourse(course.bildId, imageForCourses);
							if (imageDetailObject){
								//console.log('after getImageData -> '+ JSON.stringify(imageDetailObject));
								course.imageObject = imageDetailObject;
							}
					}
				});

					// console.log('courseDates.js -> Kurse -> '+ JSON.stringify(courses));
					// console.log('courseDates.js -> Preise -> '+ JSON.stringify(values[1]));
					// console.log('courseDates.js -> Bilder -> '+ JSON.stringify(imageForCourses));

					//Kurse in globaler Varibale speichern
					coursesFromStaticStorage = courses;

					// Render Level1 Basis Kajakkurse
					RenderCourseDates.createCourseListFor(courses, ['Level1'], 'Kanukurs', ['Kajak'], '.course-list-wrapper-level1KayakCourse');
					// Render Level2 Basis Kajakkurse
					RenderCourseDates.createCourseListFor(courses, ['Level2'], 'Kanukurs', ['Kajak'], '.course-list-wrapper-level2KayakCourse');
					// Render Level3 Aufbau Kajakkurse
					RenderCourseDates.createCourseListFor(courses, ['Level3'], 'Kanukurs', ['Kajak'], '.course-list-wrapper-level3KayakCourse');
					// Render Level4 Aufbau Kajakkurse
					RenderCourseDates.createCourseListFor(courses, ['Level4'], 'Kanukurs', ['Kajak'], '.course-list-wrapper-level4KayakCourse');
					// Render Level5 WW IV Kajakkurse
					RenderCourseDates.createCourseListFor(courses, ['Level5'], 'Kanukurs', ['Kajak'], '.course-list-wrapper-level5KayakCourse');

					// Render Level1 Kanadierkurse
					RenderCourseDates.createCourseListFor(courses, ['Level1'], 'Kanukurs', ['Kanadier'], '.course-list-wrapper-level1CanoeCourse');
					// Render Level2 Kanadierkurse
					RenderCourseDates.createCourseListFor(courses, ['Level2'], 'Kanukurs', ['Kanadier'], '.course-list-wrapper-level2CanoeCourse');
					// Render Level3 Kanadierkurse
					RenderCourseDates.createCourseListFor(courses, ['Level3'], 'Kanukurs', ['Kanadier'], '.course-list-wrapper-level3CanoeCourse');
					// Render Level4 Kanadierkurse
					RenderCourseDates.createCourseListFor(courses, ['Level4'], 'Kanukurs', ['Kanadier'], '.course-list-wrapper-level4CanoeCourse');
					// Render Level5 Kanadierkurse
					RenderCourseDates.createCourseListFor(courses, ['Level5'], 'Kanukurs', ['Kanadier'], '.course-list-wrapper-level5CanoeCourse');

					RenderCourseDates.createCourseListFor(courses, ['alle'], 'Eskimotieren', ['alle'], '.course-list-wrapper-rollCourse');
					RenderCourseDates.createCourseListFor(courses, ['alle'], 'Rettungskurs', ['alle'], '.course-list-wrapper-saftyCourse');

					//RenderCourseDates.createCourseListFor(courses, ['Level2','Level3-Level4','Level5'], 'Packraft Kurs', ['Packraft'], '.course-list-wrapper-packraftCourse');

					RenderCourseDates.createCourseListFor(courses, ['Level2'], 'Packraft Kurs', ['Packraft'], '.course-list-wrapper-level2PackraftCourse');
					RenderCourseDates.createCourseListFor(courses, ['Level3-Level4'], 'Packraft Kurs', ['Packraft'], '.course-list-wrapper-level34PackraftCourse');
					RenderCourseDates.createCourseListFor(courses, ['Level5'], 'Packraft Kurs', ['Packraft'], '.course-list-wrapper-level5PackraftCourse');
					RenderCourseDates.createCourseListFor(courses, ['Level2','Level3-Level4','Level5'], 'Packraft Kurs', ['Packraft'], '.course-list-wrapper-packraftCourse');

					RenderCourseDates.createPaddleJourniesOverview(courses);
					RenderCourseDates.createPaddleJournies(courses);

					RenderCourseDates.createNewsList(courses, '.course-list-wrapper-news');
					resolve();
			})
			.catch((error) => {
				console.log(error);
				reject(error);
			});


			
			// Service.call('GET', '/api/kurse.php') // http://localhost:3000/api/kurse.php
			// 	.then(async (courses) => {
			// 		// Datum vom Format yyyy-mm-dd ins Format yyyy/mm/dd konvertieren
			// 		courses.forEach((course) => {
			// 			course.vonDatum = Dates.convertToAllBrowsersReadableDate(course.vonDatum);
			// 			course.bisDatum = Dates.convertToAllBrowsersReadableDate(course.bisDatum);
			// 		});

			// 		//Kurse in globaler Varibale speichern
			// 		coursesFromStaticStorage = courses;

			// 		// Render Level1 Basis Kajakkurse
			// 		RenderCourseDates.createCourseListFor(courses, ['Level1'], 'Kanukurs', ['Kajak'], '.course-list-wrapper-level1KayakCourse');
			// 		// Render Level2 Basis Kajakkurse
			// 		RenderCourseDates.createCourseListFor(courses, ['Level2'], 'Kanukurs', ['Kajak'], '.course-list-wrapper-level2KayakCourse');
			// 		// Render Level3 Aufbau Kajakkurse
			// 		RenderCourseDates.createCourseListFor(courses, ['Level3'], 'Kanukurs', ['Kajak'], '.course-list-wrapper-level3KayakCourse');
			// 		// Render Level4 Aufbau Kajakkurse
			// 		RenderCourseDates.createCourseListFor(courses, ['Level4'], 'Kanukurs', ['Kajak'], '.course-list-wrapper-level4KayakCourse');
			// 		// Render Level5 WW IV Kajakkurse
			// 		RenderCourseDates.createCourseListFor(courses, ['Level5'], 'Kanukurs', ['Kajak'], '.course-list-wrapper-level5KayakCourse');

			// 		// Render Level1 Kanadierkurse
			// 		RenderCourseDates.createCourseListFor(courses, ['Level1'], 'Kanukurs', ['Kanadier'], '.course-list-wrapper-level1CanoeCourse');
			// 		// Render Level2 Kanadierkurse
			// 		RenderCourseDates.createCourseListFor(courses, ['Level2'], 'Kanukurs', ['Kanadier'], '.course-list-wrapper-level2CanoeCourse');
			// 		// Render Level3 Kanadierkurse
			// 		RenderCourseDates.createCourseListFor(courses, ['Level3'], 'Kanukurs', ['Kanadier'], '.course-list-wrapper-level3CanoeCourse');
			// 		// Render Level4 Kanadierkurse
			// 		RenderCourseDates.createCourseListFor(courses, ['Level4'], 'Kanukurs', ['Kanadier'], '.course-list-wrapper-level4CanoeCourse');
			// 		// Render Level5 Kanadierkurse
			// 		RenderCourseDates.createCourseListFor(courses, ['Level5'], 'Kanukurs', ['Kanadier'], '.course-list-wrapper-level5CanoeCourse');

			// 		RenderCourseDates.createCourseListFor(courses, ['alle'], 'Eskimotieren', ['alle'], '.course-list-wrapper-rollCourse');
			// 		RenderCourseDates.createCourseListFor(courses, ['alle'], 'Rettungskurs', ['alle'], '.course-list-wrapper-saftyCourse');

			// 		//RenderCourseDates.createCourseListFor(courses, ['Level2','Level3-Level4','Level5'], 'Packraft Kurs', ['Packraft'], '.course-list-wrapper-packraftCourse');

			// 		RenderCourseDates.createCourseListFor(courses, ['Level2'], 'Packraft Kurs', ['Packraft'], '.course-list-wrapper-level2PackraftCourse');
			// 		RenderCourseDates.createCourseListFor(courses, ['Level3-Level4'], 'Packraft Kurs', ['Packraft'], '.course-list-wrapper-level34PackraftCourse');
			// 		RenderCourseDates.createCourseListFor(courses, ['Level5'], 'Packraft Kurs', ['Packraft'], '.course-list-wrapper-level5PackraftCourse');
			// 		RenderCourseDates.createCourseListFor(courses, ['Level2','Level3-Level4','Level5'], 'Packraft Kurs', ['Packraft'], '.course-list-wrapper-packraftCourse');

			// 		RenderCourseDates.createPaddleJourniesOverview(courses);
			// 		RenderCourseDates.createPaddleJournies(courses);
			// 		resolve();
			// 	})
			// 	.catch((error) => {
			// 		console.log(error);
			// 		reject(error);
			// 	});
		});
		return promise;
	}


	// public api
	return {
		loadAndRender: init,
		getCoursesFromStaticStorage
	};
})(RenderCourseDates, Dates);
