/* --- SOURCES DE DONNÉES PROCÉDURALES --- */

/* 1. CONFIGURATION GRAMMATICALE */
const PRONOUNS = [
    { label: "1ère pers. singulier", val: "Je", elided: "J'", id: 0 },
    { label: "2ème pers. singulier", val: "Tu", id: 1 },
    { label: "3ème pers. singulier", val: "Il", alt: ["Elle", "On"], id: 2 },
    { label: "1ère pers. pluriel", val: "Nous", id: 3 },
    { label: "2ème pers. pluriel", val: "Vous", id: 4 },
    { label: "3ème pers. pluriel", val: "Ils", alt: ["Elles"], id: 5 }
];

const TENSES = [
    { id: "present", label: "Présent" },
    { id: "futur", label: "Futur" },
    { id: "imparfait", label: "Imparfait" }
];

/* 2. BASE DE DONNÉES VERBES & CONTEXTES */
// Chaque verbe a ses conjugaisons et une liste de "fins de phrases" (contexts) qui font sens.
const VERBS_DB = [
    {
        inf: "chanter",
        contexts: ["très fort sous la douche.", "une belle mélodie.", "avec la chorale de l'école."],
        conj: {
            present: ["chante", "chantes", "chante", "chantons", "chantez", "chantent"],
            futur: ["chanterai", "chanteras", "chantera", "chanterons", "chanterez", "chanteront"],
            imparfait: ["chantais", "chantais", "chantait", "chantions", "chantiez", "chantaient"]
        }
    },
    {
        inf: "manger",
        contexts: ["une grosse pomme rouge.", "du gâteau au chocolat.", "à la cantine avec les copains."],
        conj: {
            present: ["mange", "manges", "mange", "mangeons", "mangez", "mangent"],
            futur: ["mangerai", "mangeras", "mangera", "mangerons", "mangerez", "mangeront"],
            imparfait: ["mangeais", "mangeais", "mangeait", "mangions", "mangiez", "mangeaient"]
        }
    },
    {
        inf: "finir",
        contexts: ["les devoirs de mathématiques.", "le dessin pour maman.", "de ranger la chambre."],
        conj: {
            present: ["finis", "finis", "finit", "finissons", "finissez", "finissent"],
            futur: ["finirai", "finiras", "finira", "finirons", "finirez", "finiront"],
            imparfait: ["finissais", "finissais", "finissait", "finissions", "finissiez", "finissaient"]
        }
    },
    {
        inf: "aller",
        contexts: ["au cinéma ce soir.", "jouer dans le jardin.", "voir la mer pendant les vacances."],
        conj: {
            present: ["vais", "vas", "va", "allons", "allez", "vont"],
            futur: ["irai", "iras", "ira", "irons", "irez", "iront"],
            imparfait: ["allais", "allais", "allait", "allions", "alliez", "allaient"]
        }
    },
    {
        inf: "être",
        contexts: ["le champion du monde.", "très gentil avec les animaux.", "en retard pour l'école."],
        conj: {
            present: ["suis", "es", "est", "sommes", "êtes", "sont"],
            futur: ["serai", "seras", "sera", "serons", "serez", "seront"],
            imparfait: ["étais", "étais", "était", "étions", "étiez", "étaient"]
        }
    },
    {
        inf: "avoir",
        contexts: ["un nouveau vélo rouge.", "beaucoup de chance.", "envie de dormir."],
        conj: {
            present: ["ai", "as", "a", "avons", "avez", "ont"],
            futur: ["aurai", "auras", "aura", "aurons", "aurez", "auront"],
            imparfait: ["avais", "avais", "avait", "avions", "aviez", "avaient"]
        }
    },
    {
        inf: "faire",
        contexts: ["une belle grimace.", "du sport le mercredi.", "un château de sable."],
        conj: {
            present: ["fais", "fais", "fait", "faisons", "faites", "font"],
            futur: ["ferai", "feras", "fera", "ferons", "ferez", "feront"],
            imparfait: ["faisais", "faisais", "faisait", "faisions", "faisiez", "faisaient"]
        }
    },
    {
        inf: "prendre",
        contexts: ["le bus de 8 heures.", "une photo de la famille.", "soin de mon petit frère."],
        conj: {
            present: ["prends", "prends", "prend", "prenons", "prenez", "prennent"],
            futur: ["prendrai", "prendras", "prendra", "prendrons", "prendrez", "prendront"],
            imparfait: ["prenais", "prenais", "prenait", "prenions", "preniez", "prenaient"]
        }
    },
    // --- NOUVEAUX VERBES AJOUTÉS ---
    {
        inf: "pouvoir",
        contexts: ["jouer dehors avec les amis.", "faire du vélo sans les petites roues.", "regarder un dessin animé."],
        conj: {
            present: ["peux", "peux", "peut", "pouvons", "pouvez", "peuvent"],
            futur: ["pourrai", "pourras", "pourra", "pourrons", "pourrez", "pourront"],
            imparfait: ["pouvais", "pouvais", "pouvait", "pouvions", "pouviez", "pouvaient"]
        }
    },
    {
        inf: "vouloir",
        contexts: ["une glace à la vanille.", "aller au parc d'attractions.", "un nouveau jouet pour Noël."],
        conj: {
            present: ["veux", "veux", "veut", "voulons", "voulez", "veulent"],
            futur: ["voudrai", "voudras", "voudra", "voudrons", "voudrez", "voudront"],
            imparfait: ["voulais", "voulais", "voulait", "voulions", "vouliez", "voulaient"]
        }
    },
    {
        inf: "vendre",
        contexts: ["des vieux jouets au vide-grenier.", "de la limonade fraîche.", "des gâteaux pour l'école."],
        conj: {
            present: ["vends", "vends", "vend", "vendons", "vendez", "vendent"],
            futur: ["vendrai", "vendras", "vendra", "vendrons", "vendrez", "vendront"],
            imparfait: ["vendais", "vendais", "vendait", "vendions", "vendiez", "vendaient"]
        }
    },
    {
        inf: "entendre",
        contexts: ["le chant des oiseaux le matin.", "un bruit bizarre dans le grenier.", "la musique des voisins."],
        conj: {
            present: ["entends", "entends", "entend", "entendons", "entendez", "entendent"],
            futur: ["entendrai", "entendras", "entendra", "entendrons", "entendrez", "entendront"],
            imparfait: ["entendais", "entendais", "entendait", "entendions", "entendiez", "entendaient"]
        }
    },
    {
        inf: "comprendre",
        contexts: ["la leçon de mathématiques.", "l'histoire du livre.", "pourquoi il pleut aujourd'hui."],
        conj: {
            present: ["comprends", "comprends", "comprend", "comprenons", "comprenez", "comprennent"],
            futur: ["comprendrai", "comprendras", "comprendra", "comprendrons", "comprendrez", "comprendront"],
            imparfait: ["comprenais", "comprenais", "comprenait", "comprenions", "compreniez", "comprenaient"]
        }
    },
    {
        inf: "dire",
        contexts: ["bonjour à la dame.", "la vérité à papa et maman.", "un secret à mon meilleur ami."],
        conj: {
            present: ["dis", "dis", "dit", "disons", "dites", "disent"],
            futur: ["dirai", "diras", "dira", "dirons", "direz", "diront"],
            imparfait: ["disais", "disais", "disait", "disions", "disiez", "disaient"]
        }
    },
    {
        inf: "choisir",
        contexts: ["un cadeau pour l'anniversaire.", "la couleur de la peinture.", "le parfum de la glace."],
        conj: {
            present: ["choisis", "choisis", "choisit", "choisissons", "choisissez", "choisissent"],
            futur: ["choisirai", "choisiras", "choisira", "choisirons", "choisirez", "choisiront"],
            imparfait: ["choisissais", "choisissais", "choisissait", "choisissions", "choisissiez", "choisissaient"]
        }
    },
    {
        inf: "réfléchir",
        contexts: ["avant de répondre à la question.", "à la solution du problème.", "calmement dans la chambre."],
        conj: {
            present: ["réfléchis", "réfléchis", "réfléchit", "réfléchissons", "réfléchissez", "réfléchissent"],
            futur: ["réfléchirai", "réfléchiras", "réfléchira", "réfléchirons", "réfléchirez", "réfléchiront"],
            imparfait: ["réfléchissais", "réfléchissais", "réfléchissait", "réfléchissions", "réfléchissiez", "réfléchissaient"]
        }
    },
    {
        inf: "répartir",
        contexts: ["les cartes pour le jeu.", "les bonbons entre les amis.", "les tâches ménagères à la maison."],
        conj: {
            present: ["répartis", "répartis", "répartit", "répartissons", "répartissez", "répartissent"],
            futur: ["répartirai", "répartiras", "répartira", "répartirons", "répartirez", "répartiront"],
            imparfait: ["répartissais", "répartissais", "répartissait", "répartissions", "répartissiez", "répartissaient"]
        }
    }
];

/* 3. VOCABULAIRE & GRAMMAIRE CLASSIQUE */
const VOCABULARY_SOURCE = [
    "mélanger","argent","bijou","gens","dangereux","ajouter","nuage","pigeon","décorer","couteau",
	"aucun","donc","cinq","coup","pourquoi","skier","goûter","gourmand","langue","tigre","gai",
	"légume","également","déguiser"
];

// Grammaire classique (Identification de nature)
const GRAMMAR_SOURCE = [
    { text: "[Paris] est une belle ville.", type: "NOM PROPRE", distractors: ["NOM", "ADJECTIF"] },
    { text: "Je joue avec [Thomas].", type: "NOM PROPRE", distractors: ["VERBE", "PRONOM"] },
    { text: "[Il] mange une pomme.", type: "PRONOM", distractors: ["NOM", "VERBE"] },
    { text: "[Nous] partons demain.", type: "PRONOM", distractors: ["NOM PROPRE", "ADJECTIF"] },
    { text: "Le [chat] dort sur le lit.", type: "NOM", distractors: ["VERBE", "ADJECTIF"] },
    { text: "Il mange une [pomme] rouge.", type: "NOM", distractors: ["NOM PROPRE", "ADJECTIF"] },
    { text: "La petite fille [chante] bien.", type: "VERBE", distractors: ["NOM", "ADJECTIF"] },
    { text: "Le soleil est [chaud].", type: "ADJECTIF", distractors: ["NOM", "VERBE"] },
    { text: "Une [grande] maison blanche.", type: "ADJECTIF", distractors: ["PRONOM", "VERBE"] },
    { text: "Le vent [souffle] fort.", type: "VERBE", distractors: ["NOM", "ADJECTIF"] }
];

/* --- MOTEUR DE GÉNÉRATION --- */

export const DATA = {
    vocabulary: VOCABULARY_SOURCE,
    grammar: GRAMMAR_SOURCE,
    confusionPairs: [
         { id: "bp", label: "b / p", letters: ["b", "p"], words: { b: ["ballon", "bain", "bol", "bus", "bébé", "bateau", "botte", "biche", "banane"], p: ["papa", "pain", "pont", "pull", "poire", "porte", "pile", "poule", "panier"] }},
         { id: "dt", label: "d / t", letters: ["d", "t"], words: { d: ["dos", "dix", "dent", "dame", "douche", "dragon", "dune", "domino"], t: ["tête", "tour", "tasse", "tigre", "toit", "tortue", "tapis", "tulipe"] }},
         { id: "fv", label: "f / v", letters: ["f", "v"], words: { f: ["feu", "fer", "fil", "fée", "fleur", "fusée", "forêt", "fourmi"], v: ["vis", "ver", "va", "vent", "ville", "voiture", "valise", "vélo"] }},
         { id: "mn", label: "m / n", letters: ["m", "n"], words: { m: ["maman", "mur", "miel", "moto", "midi", "pomme"], n: ["non", "nid", "neige", "nuit", "nuage", "banane"] }},
         { id: "cg", label: "c / g", letters: ["c", "g"], words: { c: ["car", "cou", "cube", "carte", "coq", "classe"], g: ["gare", "goût", "gomme", "gâteau", "gant", "glace"] }}
    ],
    shop: [
        { id: 'f1', name: "Clown", icon: "🐠", price: 20, type: 'fish', scale: 1, speed: 1 },
        { id: 'd2', name: "Corail", icon: "🪸", price: 25, type: 'deco' },
        { id: 'f2', name: "Chirurgien", icon: "🐟", price: 30, type: 'fish', scale: 1, speed: 1.2 },
        { id: 'f3', name: "Globe", icon: "🐡", price: 40, type: 'fish', scale: 1.2, speed: 0.8 },
        { id: 'd1', name: "Crabe", icon: "🦀", price: 50, type: 'deco' },
        { id: 'd4', name: "Ancre", icon: "⚓", price: 60, type: 'deco' },
        { id: 'f6', name: "Poulpe", icon: "🐙", price: 70, type: 'fish', scale: 1.3, speed: 1 },
        { id: 'f7', name: "Tortue", icon: "🐢", price: 80, type: 'fish', scale: 1.2, speed: 0.6 },
        { id: 'd6', name: "Amphore", icon: "🏺", price: 90, type: 'deco' },
        { id: 'f4', name: "Requin", icon: "🦈", price: 100, type: 'fish', scale: 2, speed: 1.5 },
        { id: 'f8', name: "Homard", icon: "🦞", price: 110, type: 'fish', scale: 1, speed: 0.5 },
        { id: 'f9', name: "Calamar", icon: "🦑", price: 120, type: 'fish', scale: 1.4, speed: 1.2 },
        { id: 'f5', name: "Dauphin", icon: "🐬", price: 150, type: 'fish', scale: 1.5, speed: 1.8 },
        { id: 'f10', name: "Méduse", icon: "🪼", price: 180, type: 'fish', scale: 1.2, speed: 0.3 },
        { id: 'd3', name: "Coffre", icon: "💰", price: 200, type: 'deco' },
        { id: 'd5', name: "Château", icon: "🏰", price: 300, type: 'deco', scale: 3 },
        { id: 'f11', name: "Baleine", icon: "🐋", price: 500, type: 'fish', scale: 4, speed: 0.4 },
        { id: 'f12', name: "Sirène", icon: "🧜‍♀️", price: 1000, type: 'fish', scale: 1.5, speed: 1 }
    ],

    // --- GÉNÉRATEURS ---

    // Pour le jeu Verbes : Génère une consigne complexe
    generateVerbQuestion: () => {
        const verbData = VERBS_DB[Math.floor(Math.random() * VERBS_DB.length)];
        const tense = TENSES[Math.floor(Math.random() * TENSES.length)];
        const personIndex = Math.floor(Math.random() * 6); // 0 à 5
        const person = PRONOUNS[personIndex];

        // Choix de la forme verbale correcte
        const correctVerb = verbData.conj[tense.id][personIndex];
        
        // Gestion de l'élision (J' / Je)
        let correctPronom = person.val;
        if (personIndex === 0 && person.elided) {
            const vowels = ['a','e','i','o','u','y','h','é','è','ê'];
            if (vowels.includes(correctVerb.charAt(0).toLowerCase())) {
                correctPronom = person.elided;
            }
        }
        // Choix d'un pronom alternatif pour la 3ème pers (Il/Elle/On)
        if (person.alt && Math.random() < 0.5) {
            correctPronom = person.alt[Math.floor(Math.random() * person.alt.length)];
        }

        // Contexte aléatoire
        const context = verbData.contexts[Math.floor(Math.random() * verbData.contexts.length)];

        // Génération des distracteurs
        // 1. Distracteurs Pronoms : Prendre 2 autres pronoms aléatoires
        let pronounPool = PRONOUNS.filter(p => p.id !== personIndex).map(p => p.val);
        // Mélanger et prendre 2
        pronounPool.sort(() => Math.random() - 0.5);
        let distractorPronouns = pronounPool.slice(0, 2);

        // 2. Distracteurs Verbes : Prendre 2 autres conjugaisons du MÊME verbe/temps mais AUTRE personne
        let verbPool = verbData.conj[tense.id].filter((v, i) => i !== personIndex);
        // Dédoublonnage (car "chante" existe en 1ere et 3eme personne)
        verbPool = [...new Set(verbPool)];
        verbPool.sort(() => Math.random() - 0.5);
        let distractorVerbs = verbPool.slice(0, 2);

        return {
            instruction: {
                person: person.label,
                verb: verbData.inf,
                tense: tense.label
            },
            sentenceParts: {
                start: "", // vide car structure fixe
                end: context
            },
            answer: {
                pronom: correctPronom,
                verb: correctVerb
            },
            options: {
                pronoms: [correctPronom, ...distractorPronouns],
                verbs: [correctVerb, ...distractorVerbs]
            }
        };
    },

    // Pour le jeu Syntaxe : Génère une phrase complète à remettre dans l'ordre
    generateSentence: () => {
        const verbData = VERBS_DB[Math.floor(Math.random() * VERBS_DB.length)];
        const tense = TENSES[Math.floor(Math.random() * TENSES.length)];
        const personIndex = Math.floor(Math.random() * 6);
        const person = PRONOUNS[personIndex];

        // Forme verbale
        const verb = verbData.conj[tense.id][personIndex];

        // Pronom (gestion élision)
        let pronom = person.val;
        if (personIndex === 0 && person.elided) {
            const vowels = ['a','e','i','o','u','y','h','é','è','ê'];
            if (vowels.includes(verb.charAt(0).toLowerCase())) {
                pronom = person.elided;
            }
        } else if (person.alt && Math.random() < 0.5) {
            pronom = person.alt[Math.floor(Math.random() * person.alt.length)];
        }

        const context = verbData.contexts[Math.floor(Math.random() * verbData.contexts.length)];
        
        // Assemblage : "Je" + "chante" + "sous la douche."
        const fullString = `${pronom} ${verb} ${context}`;
        
        // Nettoyage et découpe pour le jeu
        // On enlève le point final pour le découpage, ou on le garde attaché au dernier mot
        const words = fullString.split(' ');
        
        return {
            target: fullString,
            words: words
        };
    }
};