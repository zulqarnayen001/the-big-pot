/* Every word in the lesson, English and French side by side.
   {t1} {h1} {h2} {d0} {d1} {re} {depth} are filled in from rules.js. {t1c} means the figure with its °C sign.
   The French is a draft for a qualified Canadian French translator to review. */
(function (root) {
  "use strict";
  var R = "renee", N = "nadia", W = "walt";

  /* VOICE LINES. The caption is always exactly what the voice says. */
  var VO = {
    f01: [R, "It's Friday night in Tansy Creek. Tomorrow is the big curling weekend, and the whole town is coming for supper.",
      "C'est vendredi soir, à Tansy Creek. Demain, c'est le grand tournoi de curling, et tout le village vient souper."],
    f02: [R, "Walt has made the chili here for thirty years. Nadia started on Tuesday.",
      "Walt prépare le chili ici depuis trente ans. Nadia a commencé mardi."],
    f03: [W, "Just leave it on the stove, kid. It's too hot for the fridge.", "Laisse ça sur le poêle, ma grande. C'est bien trop chaud pour le frigo."],
    f04: [N, "All night?", "Toute la nuit?"],
    f05: [W, "It's never hurt anybody yet.", "Ça n'a encore jamais fait de mal à personne."],
    f06: [R, "By nine, the lights are off. The outside of the pot cools down. The middle stays hot.",
      "À neuf heures, tout est éteint. Le tour de la marmite refroidit. Le milieu, lui, reste chaud."],
    f07: [R, "Between {d0} and {d1} degrees, bacteria multiply quickly. We call that range the danger zone.",
      "Entre {d0} et {d1} degrés, les bactéries se multiplient rapidement. C'est ce qu'on appelle la zone dangereuse."],
    f08: [R, "The middle of this pot drops into that zone at about two in the morning. It's still there when Nadia comes back.",
      "Le milieu de la marmite entre dans cette zone vers deux heures du matin. Il y est encore au retour de Nadia."],
    f09: [R, "In the morning, it looks fine. It smells fine. They warm it up, and nobody checks the middle.",
      "Le matin, le chili a l'air correct. Il sent bon. On le réchauffe, et personne ne vérifie le milieu."],
    f10: [R, "A hundred and twenty bowls go out. Ellie is nine. She has two.", "On sert cent vingt bols. Ellie a neuf ans. Elle en mange deux."],
    f11: [R, "Before sunrise on Sunday, Nadia's phone rings.",
      "Dimanche, avant l'aube, le téléphone de Nadia sonne."],
    f12: [N, "How many people are sick?", "Combien de personnes sont malades?"],
    f13: [R, "Ellie has been up since four with cramps. By the end of the day, forty of her neighbours are sick too.",
      "Ellie est debout depuis quatre heures du matin, avec des crampes. À la fin de la journée, quarante de ses voisins sont malades aussi."],
    f14: [R, "On Monday, they call me. I'm Renée, and I'm a public health inspector. I ask one question.",
      "Lundi, on me téléphone. Je suis Renée, inspectrice de la santé publique. Je pose une seule question."],
    f15: [R, "How long did it take to cool?", "Combien de temps le chili a-t-il mis à refroidir?"],
    f16: [R, "Nobody knows.", "Personne ne le sait."],
    f17: [R, "Hot food has to cool in two steps. Each step has its own clock.", "La nourriture chaude doit refroidir en deux étapes. Chaque étape a son propre délai."],
    f18: [R, "Step one. From {d1} degrees down to {t1}, within {h1} hours.", "Étape un. De {d1} à {t1} degrés, en {h1} heures ou moins."],
    f19: [R, "Step two. From {t1} down to {d0}, within {h2} more hours.", "Étape deux. De {t1} à {d0} degrés, dans les {h2} heures qui suivent."],
    f20: [R, "If it misses either one, it goes in the garbage.", "Si l'une des deux étapes est ratée, tout va à la poubelle."],
    f21: [R, "So let's go back to Friday night. The pot is still hot, and Nadia is still in the kitchen. This time, so are you.",
      "Alors, revenons à vendredi soir. La marmite est encore chaude, et Nadia est encore dans la cuisine. Cette fois, vous y êtes aussi."],

    fill_q: [N, "There are thirty litres of chili in this pot. How many pans do I need?", "Il y a trente litres de chili dans cette marmite. Il me faut combien de bacs?"],
    fill_deep: [R, "That's too deep. Even after {h1} hours, the middle is still hot, because the heat has too far to travel through the chili. Try more pans.",
      "C'est trop profond. Même après {h1} heures, le milieu est encore chaud, parce que la chaleur a trop de chemin à faire dans le chili. Essayez avec plus de bacs."],
    fill_many: [R, "That would cool fast, but the cooler only has room for eight. Try fewer pans.",
      "Ça refroidirait vite, mais la chambre froide a de la place pour huit bacs seulement. Essayez avec moins de bacs."],
    fill_edge: [R, "That's under the guide's limit, but the middle is still too warm after {h1} hours. The limit is only a maximum. The thermometer decides, so try more pans.",
      "C'est sous la limite du guide, mais le milieu est encore trop chaud après {h1} heures. Cette limite est seulement un maximum. C'est le thermomètre qui décide. Essayez avec plus de bacs."],
    fill_ok: [R, "Good. The chili is shallow now, so the heat in the middle can escape much sooner.",
      "Bien. Le chili est peu profond, alors la chaleur du milieu peut sortir beaucoup plus vite."],

    load_q: [N, "Walt stacked the pans to save room. Can you help me move them?", "Walt a empilé les bacs pour gagner de la place. Tu m'aides à les déplacer?"],
    load_bad: [R, "Some pans are still stacked. Cold air can't move between them, so the heat stays trapped. Give each pan its own spot on a shelf.",
      "Il y a encore des bacs empilés. L'air froid ne circule pas entre eux, alors la chaleur reste prise. Donnez à chaque bac sa place sur une tablette."],
    load_ok: [R, "That's it. Cold air can get over, under and around every pan.", "Voilà. L'air froid passe au-dessus, en dessous et autour de chaque bac."],

    lid_q: [N, "What should I put on top? I don't want anything falling in.", "Je mets quoi dessus? Je ne veux pas que quelque chose tombe dedans."],
    lid_tight: [R, "A tight lid traps the steam and the heat, so the middle cools much more slowly. The chili could still be too warm at the first check. Leave a gap so the heat can escape.",
      "Un couvercle bien fermé garde la vapeur et la chaleur, alors le milieu refroidit beaucoup plus lentement. Le chili pourrait être encore trop chaud à la première vérification. Laissez une ouverture pour que la chaleur sorte."],
    lid_open: [R, "The heat escapes, but something could drip or fall into the food and contaminate it. Food still needs some protection while it cools.",
      "La chaleur sort, mais quelque chose pourrait couler ou tomber dans la nourriture et la contaminer. Il faut quand même la protéger pendant qu'elle refroidit."],
    lid_ok: [R, "A loose cover lets the heat escape, and it still protects the food from contamination. Once the chili is cold, close the lid and write the date on it.",
      "Un couvercle entrouvert laisse sortir la chaleur et protège quand même la nourriture contre la contamination. Une fois le chili froid, fermez bien le couvercle et inscrivez la date."],

    run_q: [R, "It's nine o'clock. The pans are in the cooler, and the chili has just reached {d1} degrees. The clock starts now.",
      "Il est neuf heures. Les bacs sont dans la chambre froide, et le chili vient de descendre à {d1} degrés. Le délai commence maintenant."],
    probe_q: [N, "There's the timer, and the probe is clean. Where do I put it?",
      "La minuterie sonne, et la sonde est propre. Je la mets où?"],
    probe_edge: [R, "That's close to the outside, which always cools first. A reading there makes the food seem safer than it is. Find the spot that stays warm the longest.",
      "C'est près du bord, qui refroidit toujours en premier. Une lecture à cet endroit donne une fausse impression de sécurité. Trouvez le point qui reste chaud le plus longtemps."],
    probe_metal: [R, "The tip is touching the pan, so you're measuring the metal instead of the food. Lift it into the chili.",
      "Le bout touche le bac, alors vous mesurez le métal et non la nourriture. Remontez la sonde dans le chili."],
    probe_ok: [R, "That's the number that counts, right in the middle. Your chili passed the first check. Write it on the log.",
      "C'est le chiffre qui compte, en plein milieu. Votre chili a réussi la première vérification. Notez-le dans le registre."],

    walt_q: [W, "There's one more, from the small pot. I filled it right to the top and put it in with yours at nine, so you'd have less to wash.",
      "Il y a un autre bac, de la petite marmite. Je l'ai rempli jusqu'en haut et je l'ai mis au froid avec les vôtres à neuf heures, pour que vous ayez moins de vaisselle."],
    probe_dirty: [R, "That probe was just in another pan. Clean and sanitize it first, or you could carry bacteria from one food to the next.",
      "Cette sonde sort d'un autre bac. Nettoyez-la et assainissez-la d'abord, sinon vous pourriez transporter des bactéries d'un aliment à l'autre."],
    probe_clean: [R, "Good habit. Clean the probe before every new food, so nothing travels from one pan to the next.",
      "Bonne habitude. Nettoyez la sonde avant chaque nouvel aliment, pour ne rien transporter d'un bac à l'autre."],
    walt_hot: [R, "The edge might fool you, but the middle is much too warm for the first check. Open the manual before you decide.",
      "Le bord peut vous tromper, mais le milieu est beaucoup trop chaud pour la première vérification. Ouvrez le manuel avant de décider."],
    walt_pity: [W, "That's a lot of good chili.", "C'est beaucoup de bon chili, ça."],
    dec_heat: [R, "Many cooks would do that. But reheating doesn't undo the last {h1} hours. Some bacteria leave toxins behind, and heat doesn't destroy them. Look at what the manual says.",
      "Bien des cuisiniers feraient ça. Mais réchauffer le chili n'efface pas les {h1} dernières heures. Certaines bactéries laissent des toxines que la chaleur ne détruit pas. Regardez ce que dit le manuel."],
    dec_ice: [R, "Ice was a good idea an hour ago, while there was still time. Now the time is up. Look at the manual.",
      "La glace, c'était une bonne idée il y a une heure, quand il restait du temps. Maintenant, le délai est écoulé. Regardez le manuel."],
    dec_ok: [R, "Yes. It hurts, but it's one pan and not the whole supper. Next time, check after one hour. You can still fix it then.",
      "Oui. Ça fait de la peine, mais c'est un seul bac, pas tout le souper. La prochaine fois, vérifiez après une heure. Il sera encore temps de corriger."],
    dec_walt: [W, "Thirty years, and I never once checked.", "Trente ans, et je n'ai jamais vérifié une seule fois."],

    morn_in: [R, "It's Saturday morning, and your chili is cold. Yesterday afternoon, the crew cooled three more dishes, and each one has a log. This time, you're on your own.",
      "C'est samedi matin, et votre chili est bien froid. Hier après-midi, l'équipe a refroidi trois autres plats, et chacun a son registre. Cette fois, c'est à vous de décider."],
    soup_q: [N, "First, the vegetable soup. Do we serve it?", "D'abord, la soupe aux légumes. On la sert?"],
    soup_ok: [R, "Yes. It made both checks on time, and someone wrote it down.", "Oui. Elle a respecté les deux délais, et quelqu'un l'a noté."],
    soup_no: [R, "Look at the log again. It made both checks on time. That was safe food.", "Regardez encore le registre. La soupe a respecté les deux délais. Elle était sans danger."],
    rice_q: [N, "Next, the rice. It's been cold since last night.", "Ensuite, le riz. Il est froid depuis hier soir."],
    rice_ok: [R, "Right. It was cold by supper time, but it missed the first check. It spent too long in the danger zone, and being cold now doesn't change that.",
      "Exact. Il était froid à l'heure du souper, mais il a raté la première vérification. Il est resté trop longtemps dans la zone dangereuse, et le fait qu'il soit froid maintenant n'y change rien."],
    rice_no: [R, "It's cold now, but look at the first check. It was still too warm after {h1} hours, so bacteria had time to multiply.",
      "Il est froid maintenant, mais regardez la première vérification. Il était encore trop chaud après {h1} heures, alors les bactéries ont eu le temps de se multiplier."],
    gravy_q: [N, "Last one, the gravy. It feels cold to me.",
      "Pour finir, la sauce brune. Moi, je la trouve froide."],
    gravy_ok: [R, "Right. There's no first check, so nobody can say it was safe. That's what happened to the chili the first time.",
      "Exact. Il n'y a pas de première vérification, alors personne ne peut dire si c'était sans danger. C'est ce qui est arrivé au chili la première fois."],
    gravy_no: [R, "There's no first check on this log. If nobody can show that the food cooled in time, you have to treat it as unsafe.",
      "Il manque la première vérification dans ce registre. Si personne ne peut montrer que l'aliment a refroidi à temps, il faut le considérer comme dangereux."],
    end_good: [R, "On Saturday, they reheated your chili to {re} degrees and checked the middle. I went to Tansy Creek after all, but just for supper. Ellie had two bowls.",
      "Samedi, on a réchauffé votre chili à {re} degrés et on a vérifié le milieu. Je suis allée à Tansy Creek, finalement, mais seulement pour souper. Ellie a mangé deux bols."],
    end_bad: [R, "A dish went out that should have stayed in the kitchen. Before sunrise on Sunday, the phone rings again. Go back and look at that log.",
      "Un plat est sorti de la cuisine alors qu'il n'aurait pas dû. Dimanche, avant l'aube, le téléphone sonne encore. Retournez voir ce registre."],

    quiz_in: [R, "Three quick questions, and you're done.", "Trois petites questions, et c'est terminé."],
    q1_q: [R, "What is the danger zone?", "Quelle est la zone dangereuse?"],
    q1_ok: [R, "That's it. Keep cold food below it and hot food above it.", "C'est ça. Gardez les aliments froids en dessous et les aliments chauds au-dessus."],
    q2_q: [R, "Hot soup is at {d1} degrees at two o'clock. What must it read at the first check?", "À deux heures de l'après-midi, une soupe chaude est à {d1} degrés. Quelle doit être sa température à la première vérification?"],
    q2_ok: [R, "Right. Then you have more time to get it all the way cold.", "Exact. Ensuite, vous avez plus de temps pour la refroidir complètement."],
    q3_q: [R, "Which is a safe way to cool a big pot of soup?", "Comment refroidir une grosse marmite de soupe sans danger?"],
    q3_ok: [R, "Yes. An ice bath, stirring and shallow pans all move the heat out of the food quickly.",
      "Oui. Le bain d'eau glacée, le brassage et les bacs peu profonds font tous sortir la chaleur rapidement."],
    q3_no: [R, "That would leave the middle warm for hours. Think about where the heat has to go.", "Le milieu resterait chaud pendant des heures. Pensez au chemin que la chaleur doit faire."],
    done: [R, "That's the whole job. Shallow pans, room for the air, and two checks on the clock. Print the log and put it on your cooler door.",
      "C'est tout ce qu'il faut faire. Des bacs peu profonds, de la place pour l'air, et deux vérifications à temps. Imprimez le registre et collez-le sur la porte de votre chambre froide."]
  };

  /* SCREEN TEXT */
  var T = {
    title: ["The Big Pot", "La grosse marmite"],
    sub: ["How to cool a big batch of food safely", "Comment refroidir une grande quantité de nourriture sans danger"],
    start: ["Start", "Commencer"], resume: ["Keep going", "Continuer"], again: ["Start over", "Recommencer"],
    about: ["This lesson takes about 8 minutes. Turn your sound on, or read the captions instead.", "Cette leçon dure environ 8 minutes. Activez le son ou lisez les sous-titres."],
    label: ["Fictional story and independent sample, made for a proposal. Not an official or approved food handler course.", "Histoire fictive et exemple indépendant, préparés pour une proposition. Ce n'est pas un cours officiel ou approuvé pour les manipulateurs d'aliments."],
    simnote: ["The temperatures in the activities are simulated for this lesson. Don't use them as a guide for real food.", "Les températures des activités sont simulées pour cette leçon. Ne les utilisez pas comme guide pour de vrais aliments."],
    draftfr: ["", "Français\u00a0: ébauche à faire réviser par une traductrice ou un traducteur."],
    renee: ["Renée, public health inspector", "Renée, inspectrice de la santé publique"], nadia: ["Nadia, cook", "Nadia, cuisinière"], walt: ["Walt, volunteer", "Walt, bénévole"],
    s_watch: ["Watch", "Film"], s_fill: ["Fill", "Remplir"], s_load: ["Load", "Placer"], s_check: ["Check", "Vérifier"], s_decide: ["Decide", "Décider"], s_morning: ["Next day", "Le lendemain"], s_quiz: ["Quiz", "Questions"],
    play: ["Play", "Lecture"], pause: ["Pause", "Pause"], sound: ["Sound", "Son"], replay: ["Hear it again", "Réécouter"], skip: ["Skip the film", "Passer le film"], manual: ["Manual", "Manuel"], close: ["Close", "Fermer"],
    next: ["Next", "Suivant"], retry: ["Try again", "Réessayer"],

    c_night: ["Friday, 9 pm", "Vendredi, 21 h"], c_out: ["edge", "bord"], c_mid: ["middle", "milieu"], c_zone: ["Danger zone", "Zone dangereuse"],
    c_sat: ["Saturday, 7 am", "Samedi, 7 h"], c_supper: ["Saturday supper", "Samedi, au souper"], c_sun: ["Sunday, 5 am", "Dimanche, 5 h"], c_mon: ["Monday morning", "Lundi matin"],
    c_step1: ["Step 1", "Étape 1"], c_step2: ["Step 2", "Étape 2"], c_hours: ["{n} hours", "{n} heures"], c_more: ["{n} more hours", "{n} heures de plus"], c_back: ["Friday night again", "Retour à vendredi soir"],

    fill_p: ["Choose how many pans to use for 30 litres.", "Choisissez le nombre de bacs pour 30 litres."], fill_go: ["Pour the chili", "Verser le chili"],
    fill_n: ["{n} pans", "{n} bacs"], fill_n1: ["1 pan", "1 bac"], fill_d: ["{d} cm deep", "{d} cm de profondeur"], fill_after: ["After {h1} hours in the cooler (simulated)", "Après {h1} heures dans la chambre froide (simulation)"],
    fewer: ["Fewer", "Moins"], more: ["More", "Plus"],
    load_p: ["Drag each pan to its own spot on a shelf. Or tap a pan, then tap a spot.", "Glissez chaque bac à sa place sur une tablette. Ou touchez un bac, puis une place."], load_go: ["Close the door", "Fermer la porte"],
    lid_p: ["Choose a cover for the pans.", "Choisissez comment couvrir les bacs."], lid_t: ["Tight lid", "Couvercle fermé"], lid_l: ["Loose cover", "Couvercle entrouvert"], lid_o: ["No cover", "Sans couvercle"],
    run_p: ["Press the button to run the clock.", "Appuyez sur le bouton pour faire avancer le temps."], run_go: ["Run the clock", "Faire avancer le temps"],
    probe_p: ["Drag the probe into the chili, then use the reading.", "Glissez la sonde dans le chili, puis notez la lecture."], probe_go: ["Use this reading", "Noter cette lecture"], probe_wait: ["Hold it still: {n} of 15 seconds", "Ne bougez plus\u00a0: {n} s sur 15"], probe_wipe: ["Wiping the probe with sanitizer", "Assainissement de la sonde"], first_p: ["Walt's pan is next. What do you do first?", "C'est au tour du bac de Walt. Que faites-vous en premier?"], first_a: ["Take its temperature", "Prendre sa température"], first_b: ["Clean the probe", "Nettoyer la sonde"], probe_none: ["Not in the food yet", "Pas encore dans le chili"],
    limit: ["must be {t1c} or lower", "doit être à {t1c} ou moins"],
    walt_p: ["Check Walt's pan the same way.", "Vérifiez le bac de Walt de la même façon."],
    dec_p: ["Walt's pan reads {x} at the first check. What do you do?", "Le bac de Walt est à {x} à la première vérification. Que faites-vous?"],
    dec_open: ["Open the manual at this step", "Ouvrir le manuel à cette étape"],
    dec_a: ["Heat it to {rec}, then cool it again in shallow pans", "Le réchauffer à {rec}, puis le refroidir dans des bacs peu profonds"],
    dec_b: ["Set it in an ice bath and give it one more hour", "Le mettre dans un bain d'eau glacée pendant une heure de plus"],
    dec_c: ["Throw it out and write down why", "Le jeter et noter la raison"],
    log_t: ["Cooling log", "Registre de refroidissement"], log_d: ["Cooling log, Friday", "Registre de refroidissement, vendredi"], log_time: ["Time", "Heure"], log_temp: ["Middle of the food", "Milieu de l'aliment"], log_blank: ["not checked", "non vérifié"], log_hot: ["hot", "chaud"],
    soup: ["Vegetable soup", "Soupe aux légumes"], rice: ["Rice", "Riz"], gravy: ["Gravy", "Sauce brune"],
    keep: ["Serve it", "Servir"], toss: ["Throw it out", "Jeter"], fix: ["Go back to that log", "Retourner à ce registre"], see_end: ["See how supper went", "Voir comment le souper s'est passé"],
    q_n: ["Question {n} of 3", "Question {n} sur 3"],
    q1_a: ["{d0c} to {d1c}", "De {d0c} à {d1c}"], q1_b: ["0°C to {d0c}", "De 0\u00a0°C à {d0c}"], q1_c: ["{d1c} to 100°C", "De {d1c} à 100\u00a0°C"],
    q2_a: ["{t1c} or lower by {clock}", "{t1c} ou moins au plus tard à {clock}"], q2_b: ["40°C or lower by {clock}", "40\u00a0°C ou moins au plus tard à {clock}"], q2_c: ["{d0c} or lower by {clock}", "{d0c} ou moins au plus tard à {clock}"],
    q3_a: ["Leave it on the counter until it stops steaming, then put it in the cooler", "La laisser sur le comptoir jusqu'à ce qu'elle ne fume plus, puis la mettre dans la chambre froide"],
    q3_b: ["Stir it in an ice bath, then pour it into shallow pans in the cooler", "La brasser dans un bain d'eau glacée, puis la verser dans des bacs peu profonds, dans la chambre froide"],
    q3_c: ["Put the whole pot in the cooler with the lid on tight", "Mettre toute la marmite dans la chambre froide, couvercle fermé"],
    showfilm: ["Show me in the film", "Revoir dans le film"], showman: ["Show me in the manual", "Voir dans le manuel"], back: ["Back to the question", "Retour à la question"],
    done_low: ["You know what to look for now.", "Vous savez maintenant quoi vérifier."], turn: ["Turn your phone upright for this part.", "Tournez votre téléphone à la verticale pour cette partie."],
    done_t: ["You kept supper safe.", "Votre souper est sans danger."], done_s: ["You got {a} of {b} right on the first try.", "Réussi du premier coup\u00a0: {a} sur {b}."],
    printlog: ["Print the cooling log", "Imprimer le registre"], openman: ["Open the manual page", "Ouvrir la page du manuel"], replayfilm: ["Watch the film again", "Revoir le film"],
    first: ["first try", "du premier coup"], tried: ["got there", "réussi après un nouvel essai"]
  };

  /* THE SAMPLE MANUAL PAGE. id = the place the lesson opens it at. */
  var M = {
    title: ["Cooling hot food", "Refroidir les aliments chauds"], tag: ["Sample manual page", "Exemple de page du manuel"],
    parts: [
      { id: "zone", h: ["The danger zone", "La zone dangereuse"], p: [["Bacteria multiply quickly between {d0c} and {d1c}. This range is called the temperature danger zone. Keep cold food at {d0c} or colder, and keep hot food at {d1c} or hotter.", "Les bactéries se multiplient rapidement entre {d0c} et {d1c}. C'est la zone de températures dangereuses. Gardez les aliments froids à {d0c} ou moins et les aliments chauds à {d1c} ou plus."]] },
      { id: "steps", h: ["Two steps, two time limits", "Deux étapes, deux délais"], p: [["Food passes through the danger zone as it cools, so it has to move through quickly. Cooling happens in two steps, and each step has its own time limit.", "En refroidissant, les aliments traversent la zone dangereuse, alors il faut faire vite. Le refroidissement se fait en deux étapes, et chaque étape a son propre délai."], ["Step 1: from {d1c} to {t1c} within {h1} hours.", "Étape 1\u00a0: de {d1c} à {t1c} en {h1} heures ou moins."], ["Step 2: from {t1c} to {d0c} within {h2} more hours.", "Étape 2\u00a0: de {t1c} à {d0c} dans les {h2} heures qui suivent."], ["Start cooling before the food drops below {d1c}. Put it in an ice bath or in the cooler.", "Commencez le refroidissement avant que la température des aliments descende sous {d1c}. Mettez-les dans un bain d'eau glacée ou dans la chambre froide."]] },
      { id: "pans", h: ["Help the heat escape", "Aider la chaleur à sortir"], p: [["Thick food cools slowly because the heat in the middle has a long way to travel. Divide it into shallow pans, {depth} cm deep or less. That's the deepest they should be, and thinner food cools faster. Leave space between the pans so cold air can circulate.", "Les aliments épais refroidissent lentement, parce que la chaleur du milieu a un long chemin à faire. Répartissez-les dans des bacs peu profonds, de {depth} cm ou moins. C'est la profondeur maximale, et moins c'est épais, plus ça refroidit vite. Laissez de l'espace entre les bacs pour que l'air froid circule."], ["Cover the pans loosely while the food cools. This lets heat escape and protects the food from contamination. When the food is cold, close the lid and label it with the date.", "Couvrez les bacs sans les fermer pendant que les aliments refroidissent. La chaleur peut sortir, et les aliments sont protégés contre la contamination. Quand ils sont froids, fermez le couvercle et inscrivez la date."], ["To cool a large pot, stir the food in an ice bath or use a clean ice wand.", "Pour refroidir une grosse marmite, brassez les aliments dans un bain d'eau glacée ou utilisez une baguette glacée propre."]] },
      { id: "probe", h: ["Check with a probe thermometer", "Vérifier avec un thermomètre à sonde"], p: [["Clean and sanitize the probe before each new food. Put the tip in the thickest part of the food, or in the middle of the pan, without touching the metal. Wait at least 15 seconds, until the reading stops changing. Then record the temperature and the time.", "Nettoyez et assainissez la sonde avant chaque nouvel aliment. Placez le bout dans la partie la plus épaisse, ou au milieu du bac, sans toucher le métal. Attendez au moins 15 secondes, jusqu'à ce que la lecture se stabilise. Notez ensuite la température et l'heure."]] },
      { id: "missed", h: ["If the food misses a check", "Si une vérification est ratée"], p: [["Throw the food out if it's still above {t1c} after {h1} hours, or above {d0c} after {h2} more hours. Throw it out if nobody recorded how long it took to cool.", "Jetez les aliments s'ils sont encore au-dessus de {t1c} après {h1} heures, ou au-dessus de {d0c} après {h2} heures de plus. Jetez-les aussi si personne n'a noté le temps de refroidissement."], ["Don't reheat the food and start again. Some bacteria produce toxins that reheating doesn't destroy.", "Ne réchauffez pas les aliments pour recommencer. Certaines bactéries produisent des toxines que la chaleur ne détruit pas."]] },
      { id: "reheat", h: ["Reheating leftovers", "Réchauffer les restes"], p: [["Reheat leftovers to {rec} within 2 hours, and check the middle with a clean probe. Then keep the food at {d1c} or hotter until you serve it.", "Réchauffez les restes à {rec} en 2 heures ou moins, et vérifiez le milieu avec une sonde propre. Gardez ensuite les aliments à {d1c} ou plus jusqu'au service."]] }
    ]
  };

  function lang() { return root.Text.lang; }
  function fill(s, extra) {
    var r = root.Rules.now, fr = lang() === "fr", deg = fr ? "\u00a0°C" : "°C";
    return String(s).replace(/\{(\w+)\}/g, function (m, k) {
      if (extra && extra[k] !== undefined) return extra[k];
      if (r[k] !== undefined) return r[k];
      if (/c$/.test(k) && r[k.slice(0, -1)] !== undefined) return r[k.slice(0, -1)] + deg;
      return m;
    });
  }
  root.Text = {
    lang: "en", VO: VO, T: T, M: M, fill: fill,
    t: function (k, extra) { return fill((T[k] || ["?" + k, "?" + k])[lang() === "fr" ? 1 : 0], extra); },
    line: function (id) { return fill(VO[id][lang() === "fr" ? 2 : 1]); },
    pick: function (pair) { return fill(pair[lang() === "fr" ? 1 : 0]); },
    deg: function (n) { return Math.round(n) + (lang() === "fr" ? "\u00a0°C" : "°C"); },
    /* which figures a voice line says out loud */
    says: function (id) { var k = {}; (VO[id][1].match(/\{(\w+)\}/g) || []).forEach(function (m) { k[m.slice(1, -1)] = 1; }); return Object.keys(k); }
  };
})(typeof window === "undefined" ? globalThis : window);
