let nextId = 0;

/**
 * @param {string} question
 * @param {string} correct
 * @param {string[]} distractors
 * @param {number} difficulty
 */
function createQuestion(question, correct, distractors, difficulty) {
	const correctIndex = nextId % 4;
	nextId += 1;
	const options = [...distractors];
	options.splice(correctIndex, 0, correct);

	return { id: `q${nextId}`, question, options, correct: correctIndex, difficulty };
}

/**
 * @param {string} correct
 * @param {string[]} pool
 * @param {number} index
 * @returns {string[]}
 */
function distractorsFromPool(correct, pool, index) {
	/** @type {string[]} */
	const distractors = [];
	let cursor = index + 1;

	while (distractors.length < 3) {
		const candidate = pool[cursor % pool.length];
		if (candidate !== correct && !distractors.includes(candidate)) distractors.push(candidate);
		cursor += 1;
	}

	return distractors;
}

/** @param {number} correct */
function numericDistractors(correct) {
	return [correct - 2, correct - 1, correct + 1, correct + 2, correct + 3, correct + 4]
		.filter((value) => value >= 0 && value !== correct)
		.filter((value, index, array) => array.indexOf(value) === index)
		.slice(0, 3)
		.map(String);
}

const baseQuestions = [
	{
		question: '¿Cuál es la capital de España?',
		options: ['Madrid', 'Barcelona', 'Valencia', 'Sevilla'],
		correct: 0,
		difficulty: 1
	},
	{
		question: '¿Cuántos días tiene un año bisiesto?',
		options: ['28', '30', '29', '31'],
		correct: 2,
		difficulty: 1
	},
	{
		question: '¿Qué planeta es conocido como el planeta rojo?',
		options: ['Venus', 'Marte', 'Júpiter', 'Saturno'],
		correct: 1,
		difficulty: 1
	},
	{
		question: '¿Quién escribió “Don Quijote de la Mancha”?',
		options: ['Lope de Vega', 'Federico García Lorca', 'Miguel de Cervantes', 'Antonio Machado'],
		correct: 2,
		difficulty: 2
	},
	{
		question: '¿Cuál es el río más largo que discurre íntegramente por España?',
		options: ['Tajo', 'Duero', 'Guadalquivir', 'Ebro'],
		correct: 3,
		difficulty: 2
	},
	{
		question: '¿Qué gas absorben las plantas para hacer la fotosíntesis?',
		options: ['Oxígeno', 'Dióxido de carbono', 'Nitrógeno', 'Hidrógeno'],
		correct: 1,
		difficulty: 2
	},
	{
		question: '¿Cuántos lados tiene un hexágono?',
		options: ['5', '7', '8', '6'],
		correct: 3,
		difficulty: 2
	},
	{
		question: '¿Cuál es el idioma oficial de Brasil?',
		options: ['Español', 'Francés', 'Portugués', 'Inglés'],
		correct: 2,
		difficulty: 2
	},
	{
		question: '¿Qué número romano representa el 50?',
		options: ['L', 'C', 'D', 'M'],
		correct: 0,
		difficulty: 3
	},
	{
		question: '¿Cuál es el océano más grande del mundo?',
		options: ['Atlántico', 'Índico', 'Pacífico', 'Ártico'],
		correct: 2,
		difficulty: 3
	}
].map((item) =>
	createQuestion(
		item.question,
		item.options[item.correct],
		item.options.filter((_, index) => index !== item.correct),
		item.difficulty
	)
);

const capitals = [
	{ country: 'España', capital: 'Madrid', continent: 'Europa', difficulty: 1 },
	{ country: 'Francia', capital: 'París', continent: 'Europa', difficulty: 1 },
	{ country: 'Italia', capital: 'Roma', continent: 'Europa', difficulty: 1 },
	{ country: 'Portugal', capital: 'Lisboa', continent: 'Europa', difficulty: 1 },
	{ country: 'Alemania', capital: 'Berlín', continent: 'Europa', difficulty: 1 },
	{ country: 'Reino Unido', capital: 'Londres', continent: 'Europa', difficulty: 1 },
	{ country: 'Países Bajos', capital: 'Ámsterdam', continent: 'Europa', difficulty: 1 },
	{ country: 'Bélgica', capital: 'Bruselas', continent: 'Europa', difficulty: 1 },
	{ country: 'Suiza', capital: 'Berna', continent: 'Europa', difficulty: 1 },
	{ country: 'Austria', capital: 'Viena', continent: 'Europa', difficulty: 1 },
	{ country: 'Grecia', capital: 'Atenas', continent: 'Europa', difficulty: 1 },
	{ country: 'Polonia', capital: 'Varsovia', continent: 'Europa', difficulty: 1 },
	{ country: 'Suecia', capital: 'Estocolmo', continent: 'Europa', difficulty: 1 },
	{ country: 'Noruega', capital: 'Oslo', continent: 'Europa', difficulty: 1 },
	{ country: 'Dinamarca', capital: 'Copenhague', continent: 'Europa', difficulty: 1 },
	{ country: 'Finlandia', capital: 'Helsinki', continent: 'Europa', difficulty: 1 },
	{ country: 'Irlanda', capital: 'Dublín', continent: 'Europa', difficulty: 1 },
	{ country: 'Estados Unidos', capital: 'Washington D. C.', continent: 'América', difficulty: 1 },
	{ country: 'Canadá', capital: 'Ottawa', continent: 'América', difficulty: 1 },
	{ country: 'México', capital: 'Ciudad de México', continent: 'América', difficulty: 1 },
	{ country: 'Brasil', capital: 'Brasilia', continent: 'América', difficulty: 1 },
	{ country: 'Argentina', capital: 'Buenos Aires', continent: 'América', difficulty: 1 },
	{ country: 'Chile', capital: 'Santiago', continent: 'América', difficulty: 1 },
	{ country: 'Perú', capital: 'Lima', continent: 'América', difficulty: 1 },
	{ country: 'Colombia', capital: 'Bogotá', continent: 'América', difficulty: 1 },
	{ country: 'Cuba', capital: 'La Habana', continent: 'América', difficulty: 1 },
	{ country: 'Japón', capital: 'Tokio', continent: 'Asia', difficulty: 1 },
	{ country: 'China', capital: 'Pekín', continent: 'Asia', difficulty: 1 },
	{ country: 'India', capital: 'Nueva Delhi', continent: 'Asia', difficulty: 1 },
	{ country: 'Australia', capital: 'Canberra', continent: 'Oceanía', difficulty: 1 },
	{ country: 'Corea del Sur', capital: 'Seúl', continent: 'Asia', difficulty: 2 },
	{ country: 'Tailandia', capital: 'Bangkok', continent: 'Asia', difficulty: 2 },
	{ country: 'Indonesia', capital: 'Yakarta', continent: 'Asia', difficulty: 2 },
	{ country: 'Nueva Zelanda', capital: 'Wellington', continent: 'Oceanía', difficulty: 2 },
	{ country: 'Marruecos', capital: 'Rabat', continent: 'África', difficulty: 2 },
	{ country: 'Argelia', capital: 'Argel', continent: 'África', difficulty: 2 },
	{ country: 'Túnez', capital: 'Túnez', continent: 'África', difficulty: 2 },
	{ country: 'Nigeria', capital: 'Abuya', continent: 'África', difficulty: 2 },
	{ country: 'Uruguay', capital: 'Montevideo', continent: 'América', difficulty: 2 },
	{ country: 'Paraguay', capital: 'Asunción', continent: 'América', difficulty: 2 },
	{ country: 'Venezuela', capital: 'Caracas', continent: 'América', difficulty: 2 },
	{ country: 'Ecuador', capital: 'Quito', continent: 'América', difficulty: 2 },
	{ country: 'Guatemala', capital: 'Ciudad de Guatemala', continent: 'América', difficulty: 2 },
	{ country: 'Costa Rica', capital: 'San José', continent: 'América', difficulty: 2 },
	{ country: 'Panamá', capital: 'Ciudad de Panamá', continent: 'América', difficulty: 2 },
	{ country: 'República Dominicana', capital: 'Santo Domingo', continent: 'América', difficulty: 2 },
	{ country: 'Haití', capital: 'Puerto Príncipe', continent: 'América', difficulty: 2 },
	{ country: 'Jamaica', capital: 'Kingston', continent: 'América', difficulty: 2 },
	{ country: 'Islandia', capital: 'Reikiavik', continent: 'Europa', difficulty: 2 },
	{ country: 'Luxemburgo', capital: 'Luxemburgo', continent: 'Europa', difficulty: 2 },
	{ country: 'Montenegro', capital: 'Podgorica', continent: 'Europa', difficulty: 2 },
	{ country: 'Albania', capital: 'Tirana', continent: 'Europa', difficulty: 2 },
	{ country: 'Bulgaria', capital: 'Sofía', continent: 'Europa', difficulty: 2 },
	{ country: 'Rumanía', capital: 'Bucarest', continent: 'Europa', difficulty: 2 },
	{ country: 'Hungría', capital: 'Budapest', continent: 'Europa', difficulty: 2 },
	{ country: 'Chequia', capital: 'Praga', continent: 'Europa', difficulty: 3 },
	{ country: 'Eslovaquia', capital: 'Bratislava', continent: 'Europa', difficulty: 3 },
	{ country: 'Croacia', capital: 'Zagreb', continent: 'Europa', difficulty: 3 },
	{ country: 'Serbia', capital: 'Belgrado', continent: 'Europa', difficulty: 3 },
	{ country: 'Bosnia y Herzegovina', capital: 'Sarajevo', continent: 'Europa', difficulty: 3 },
	{ country: 'Estonia', capital: 'Tallin', continent: 'Europa', difficulty: 3 },
	{ country: 'Letonia', capital: 'Riga', continent: 'Europa', difficulty: 3 },
	{ country: 'Lituania', capital: 'Vilna', continent: 'Europa', difficulty: 3 },
	{ country: 'Malta', capital: 'La Valeta', continent: 'Europa', difficulty: 3 },
	{ country: 'Vietnam', capital: 'Hanói', continent: 'Asia', difficulty: 3 },
	{ country: 'Filipinas', capital: 'Manila', continent: 'Asia', difficulty: 3 },
	{ country: 'Singapur', capital: 'Singapur', continent: 'Asia', difficulty: 3 },
	{ country: 'Pakistán', capital: 'Islamabad', continent: 'Asia', difficulty: 3 },
	{ country: 'Bangladés', capital: 'Daca', continent: 'Asia', difficulty: 3 },
	{ country: 'Nepal', capital: 'Katmandú', continent: 'Asia', difficulty: 3 },
	{ country: 'Myanmar', capital: 'Naypyidaw', continent: 'Asia', difficulty: 3 },
	{ country: 'Camboya', capital: 'Nom Pen', continent: 'Asia', difficulty: 3 },
	{ country: 'Laos', capital: 'Vientiane', continent: 'Asia', difficulty: 3 },
	{ country: 'Mongolia', capital: 'Ulán Bator', continent: 'Asia', difficulty: 3 },
	{ country: 'Afganistán', capital: 'Kabul', continent: 'Asia', difficulty: 3 },
	{ country: 'Uzbekistán', capital: 'Tashkent', continent: 'Asia', difficulty: 3 },
	{ country: 'Turkmenistán', capital: 'Asjabad', continent: 'Asia', difficulty: 3 },
	{ country: 'Kirguistán', capital: 'Biskek', continent: 'Asia', difficulty: 3 },
	{ country: 'Ethiopia', capital: 'Addis Abeba', continent: 'África', difficulty: 3 },
	{ country: 'Kenia', capital: 'Nairobi', continent: 'África', difficulty: 3 }
];

const capitalPool = capitals.map((item) => item.capital);
const countryPool = capitals.map((item) => item.country);
const continentPool = ['África', 'América', 'Asia', 'Europa', 'Oceanía'];

const geographyQuestions = capitals.flatMap((item, index) => {
	const capitalQuestion = createQuestion(
		`¿Cuál es la capital de ${item.country}?`,
		item.capital,
		distractorsFromPool(item.capital, capitalPool, index),
		item.difficulty
	);

	const secondQuestion =
		index % 2 === 0
			? createQuestion(
					`¿En qué país se encuentra ${item.capital}?`,
					item.country,
					distractorsFromPool(item.country, countryPool, index + 1),
					item.difficulty
				)
			: createQuestion(
					`¿En qué continente está ${item.country}?`,
					item.continent,
					distractorsFromPool(item.continent, continentPool, index + 1),
					item.difficulty
				);

	return [capitalQuestion, secondQuestion];
});

const mathQuestions = Array.from({ length: 130 }, (_, index) => {
	const difficulty = index < 44 ? 1 : index < 87 ? 2 : 3;
	let question;
	let correct;

	if (difficulty === 1) {
		const a = ((index * 7) % 20) + 1;
		const b = ((index * 11) % 20) + 1;

		if (index % 2 === 0) {
			question = `¿Cuánto es ${a} + ${b}?`;
			correct = a + b;
		} else {
			const total = a + 20;
			question = `¿Cuánto es ${total} - ${b}?`;
			correct = total - b;
		}
	} else if (difficulty === 2) {
		const a = (index % 9) + 2;
		const b = (index % 7) + 2;

		if (index % 3 === 0) {
			question = `¿Cuánto es ${a * b} ÷ ${b}?`;
			correct = a;
		} else {
			question = `¿Cuánto es ${a} × ${b}?`;
			correct = a * b;
		}
	} else {
		const a = (index % 9) + 3;
		const b = (index % 7) + 3;

		if (index % 3 === 0) {
			question = `¿Cuánto es ${a}² + ${b}?`;
			correct = a * a + b;
		} else if (index % 3 === 1) {
			question = `¿Cuánto es ${a} × ${b} + ${a}?`;
			correct = a * b + a;
		} else {
			question = `¿Cuánto es ${a} × ${b} − ${b}?`;
			correct = a * b - b;
		}
	}

	return createQuestion(question, String(correct), numericDistractors(correct), difficulty);
});

const videoGames = [
	{ title: 'Super Mario Bros.', developer: 'Nintendo', year: 1985, difficulty: 1 },
	{ title: 'The Legend of Zelda', developer: 'Nintendo', year: 1986, difficulty: 1 },
	{ title: 'Tetris', developer: 'Alexey Pajitnov', year: 1984, difficulty: 1 },
	{ title: 'Pac-Man', developer: 'Namco', year: 1980, difficulty: 1 },
	{ title: 'Donkey Kong', developer: 'Nintendo', year: 1981, difficulty: 1 },
	{ title: 'Sonic the Hedgehog', developer: 'Sega', year: 1991, difficulty: 1 },
	{ title: 'Street Fighter II', developer: 'Capcom', year: 1991, difficulty: 1 },
	{ title: 'DOOM', developer: 'id Software', year: 1993, difficulty: 1 },
	{ title: 'Half-Life', developer: 'Valve', year: 1998, difficulty: 1 },
	{ title: 'Counter-Strike', developer: 'Valve', year: 1999, difficulty: 1 },
	{ title: 'World of Warcraft', developer: 'Blizzard Entertainment', year: 2004, difficulty: 1 },
	{ title: 'League of Legends', developer: 'Riot Games', year: 2009, difficulty: 1 },
	{ title: 'Minecraft', developer: 'Mojang', year: 2011, difficulty: 1 },
	{ title: 'Fortnite', developer: 'Epic Games', year: 2017, difficulty: 1 },
	{ title: 'Among Us', developer: 'Innersloth', year: 2018, difficulty: 1 },
	{ title: 'GTA V', developer: 'Rockstar North', year: 2013, difficulty: 1 },
	{ title: 'Red Dead Redemption 2', developer: 'Rockstar Games', year: 2018, difficulty: 1 },
	{ title: 'The Witcher 3: Wild Hunt', developer: 'CD Projekt Red', year: 2015, difficulty: 1 },
	{ title: 'Elden Ring', developer: 'FromSoftware', year: 2022, difficulty: 1 },
	{ title: 'Super Mario Odyssey', developer: 'Nintendo', year: 2017, difficulty: 1 },
	{ title: 'The Legend of Zelda: Breath of the Wild', developer: 'Nintendo', year: 2017, difficulty: 1 },
	{ title: 'Pokémon Go', developer: 'Niantic', year: 2016, difficulty: 1 },
	{ title: 'Apex Legends', developer: 'Respawn Entertainment', year: 2019, difficulty: 1 },
	{ title: 'Overwatch', developer: 'Blizzard Entertainment', year: 2016, difficulty: 1 },
	{ title: 'Valorant', developer: 'Riot Games', year: 2020, difficulty: 1 },
	{ title: 'Rocket League', developer: 'Psyonix', year: 2015, difficulty: 1 },
	{ title: 'Stardew Valley', developer: 'ConcernedApe', year: 2016, difficulty: 1 },
	{ title: 'Portal', developer: 'Valve', year: 2007, difficulty: 1 },
	{ title: 'Ghost of Tsushima', developer: 'Sucker Punch Productions', year: 2020, difficulty: 1 },
	{ title: 'Spider-Man', developer: 'Insomniac Games', year: 2018, difficulty: 1 },
	{ title: 'Uncharted 4', developer: 'Naughty Dog', year: 2016, difficulty: 1 },
	{ title: 'The Last of Us', developer: 'Naughty Dog', year: 2013, difficulty: 1 },
	{ title: 'God of War', developer: 'Santa Monica Studio', year: 2018, difficulty: 1 },
	{ title: 'Horizon Zero Dawn', developer: 'Guerrilla Games', year: 2017, difficulty: 1 },
	{ title: 'Final Fantasy VII', developer: 'Square', year: 1997, difficulty: 1 },
	{ title: 'Persona 5', developer: 'Atlus', year: 2016, difficulty: 1 },
	{ title: 'Cuphead', developer: 'Studio MDHR', year: 2017, difficulty: 1 },
	{ title: 'Hollow Knight', developer: 'Team Cherry', year: 2017, difficulty: 1 },
	{ title: 'Minecraft Dungeons', developer: 'Mojang', year: 2020, difficulty: 1 },
	{ title: 'Subway Surfers', developer: 'SYBO Games', year: 2012, difficulty: 1 },
	{ title: 'Metroid', developer: 'Nintendo', year: 1986, difficulty: 2 },
	{ title: 'Mortal Kombat', developer: 'Midway', year: 1992, difficulty: 2 },
	{ title: 'Quake', developer: 'id Software', year: 1996, difficulty: 2 },
	{ title: 'Call of Duty: Modern Warfare 2', developer: 'Infinity Ward', year: 2009, difficulty: 2 },
	{ title: 'Battlefield 1', developer: 'EA DICE', year: 2016, difficulty: 2 },
	{ title: 'Battlefield V', developer: 'EA DICE', year: 2018, difficulty: 2 },
	{ title: 'Overwatch 2', developer: 'Blizzard Entertainment', year: 2022, difficulty: 2 },
	{ title: 'Fall Guys', developer: 'Mediatonic', year: 2020, difficulty: 2 },
	{ title: 'Celeste', developer: 'Matt Makes Games', year: 2018, difficulty: 2 },
	{ title: 'Hades', developer: 'Supergiant Games', year: 2020, difficulty: 2 },
	{ title: 'Terraria', developer: 'Re-Logic', year: 2011, difficulty: 2 },
	{ title: 'Left 4 Dead', developer: 'Valve', year: 2008, difficulty: 2 },
	{ title: 'Portal 2', developer: 'Valve', year: 2011, difficulty: 2 },
	{ title: 'BioShock', developer: 'Irrational Games', year: 2007, difficulty: 2 },
	{ title: 'Mass Effect', developer: 'BioWare', year: 2007, difficulty: 2 },
	{ title: 'Mass Effect 2', developer: 'BioWare', year: 2010, difficulty: 2 },
	{ title: 'The Elder Scrolls V: Skyrim', developer: 'Bethesda Game Studios', year: 2011, difficulty: 2 },
	{ title: 'Fallout 3', developer: 'Bethesda Game Studios', year: 2008, difficulty: 2 },
	{ title: 'Fallout 4', developer: 'Bethesda Game Studios', year: 2015, difficulty: 2 },
	{ title: 'DOOM Eternal', developer: 'id Software', year: 2020, difficulty: 2 },
	{ title: 'Wolfenstein 3D', developer: 'id Software', year: 1992, difficulty: 2 },
	{ title: 'Dishonored', developer: 'Arkane Studios', year: 2012, difficulty: 2 },
	{ title: 'Ratchet & Clank: Rift Apart', developer: 'Insomniac Games', year: 2021, difficulty: 2 },
	{ title: 'Uncharted 2: Among Thieves', developer: 'Naughty Dog', year: 2009, difficulty: 2 },
	{ title: 'The Last of Us Part II', developer: 'Naughty Dog', year: 2020, difficulty: 2 },
	{ title: 'God of War Ragnarök', developer: 'Santa Monica Studio', year: 2022, difficulty: 2 },
	{ title: 'Horizon Forbidden West', developer: 'Guerrilla Games', year: 2022, difficulty: 2 },
	{ title: 'Days Gone', developer: 'Bend Studio', year: 2019, difficulty: 2 },
	{ title: 'Final Fantasy X', developer: 'Square', year: 2001, difficulty: 2 },
	{ title: 'Final Fantasy XV', developer: 'Square Enix', year: 2016, difficulty: 2 },
	{ title: 'Dragon Age: Origins', developer: 'BioWare', year: 2009, difficulty: 3 },
	{ title: 'Fallout 76', developer: 'Bethesda Game Studios', year: 2018, difficulty: 3 },
	{ title: 'Quake Champions', developer: 'id Software', year: 2017, difficulty: 3 },
	{ title: 'Commander Keen', developer: 'id Software', year: 1990, difficulty: 3 },
	{ title: 'Rage', developer: 'id Software', year: 2011, difficulty: 3 },
	{ title: 'Dishonored 2', developer: 'Arkane Studios', year: 2016, difficulty: 3 },
	{ title: 'Prey', developer: 'Arkane Studios', year: 2017, difficulty: 3 },
	{ title: 'Deathloop', developer: 'Arkane Studios', year: 2021, difficulty: 3 },
	{ title: 'Infamous Second Son', developer: 'Sucker Punch Productions', year: 2014, difficulty: 3 },
	{ title: 'Resistance: Fall of Man', developer: 'Insomniac Games', year: 2006, difficulty: 3 },
	{ title: 'Ratchet & Clank', developer: 'Insomniac Games', year: 2002, difficulty: 3 },
	{ title: 'The Last of Us Part I', developer: 'Naughty Dog', year: 2022, difficulty: 3 },
	{ title: 'Dragon Quest VIII', developer: 'Level-5', year: 2004, difficulty: 3 },
	{ title: 'Persona 4', developer: 'Atlus', year: 2008, difficulty: 2 },
	{ title: 'Persona 3', developer: 'Atlus', year: 2006, difficulty: 3 },
	{ title: 'Shin Megami Tensei: Nocturne', developer: 'Atlus', year: 2003, difficulty: 3 },
	{ title: 'Castle Crashers', developer: 'The Behemoth', year: 2008, difficulty: 3 },
	{ title: 'Ori and the Blind Forest', developer: 'Moon Studios', year: 2015, difficulty: 2 },
	{ title: 'Ori and the Will of the Wisps', developer: 'Moon Studios', year: 2020, difficulty: 3 },
	{ title: 'Final Fantasy VII Remake', developer: 'Square Enix', year: 2020, difficulty: 2 },
	{ title: 'Pokémon Red', developer: 'Game Freak', year: 1996, difficulty: 1 },
	{ title: 'Pokémon Yellow', developer: 'Game Freak', year: 1998, difficulty: 1 },
	{ title: 'Pokémon Silver', developer: 'Game Freak', year: 1999, difficulty: 2 },
	{ title: 'Pokémon Crystal', developer: 'Game Freak', year: 2000, difficulty: 2 },
	{ title: 'Pokémon FireRed', developer: 'Game Freak', year: 2004, difficulty: 2 },
	{ title: 'Pokémon LeafGreen', developer: 'Game Freak', year: 2004, difficulty: 2 },
	{ title: 'Pokémon Emerald', developer: 'Game Freak', year: 2004, difficulty: 2 },
	{ title: 'Pokémon Diamond', developer: 'Game Freak', year: 2006, difficulty: 3 },
	{ title: 'Pokémon Pearl', developer: 'Game Freak', year: 2006, difficulty: 3 },
	{ title: 'Pokémon Platinum', developer: 'Game Freak', year: 2008, difficulty: 3 }
];

const developerPool = videoGames.map((game) => game.developer);
const yearPool = videoGames.map((game) => String(game.year));

const videoGameQuestions = videoGames.flatMap((game, index) => [
	createQuestion(
		`¿Quién desarrolló ${game.title}?`,
		game.developer,
		distractorsFromPool(game.developer, developerPool, index),
		game.difficulty
	),
	createQuestion(
		`¿En qué año se lanzó ${game.title}?`,
		String(game.year),
		distractorsFromPool(String(game.year), yearPool, index + 1),
		game.difficulty
	)
]);

export const questions = [...baseQuestions, ...geographyQuestions, ...mathQuestions, ...videoGameQuestions];
