// Définit le nombre maximum de places disponibles dans le parking (ici 20).
const CAPACITY = 20;
// Définit le nom de la clé utilisée pour sauvegarder les données dans la mémoire du navigateur.
const STORAGE_KEY = "parkingVehicles";

// Crée la liste des véhicules en chargeant ceux déjà sauvegardés (ou une liste vide au démarrage).
let vehicles = loadVehicles();

// Récupère le formulaire d'enregistrement depuis la page HTML.
const entryForm = document.querySelector("#entryForm");
// Récupère le champ de saisie de la plaque d'immatriculation.
const plateInput = document.querySelector("#plate");
// Récupère le champ de saisie du nom du conducteur.
const driverInput = document.querySelector("#driver");
// Récupère la barre de recherche permettant de filtrer les véhicules.
const searchInput = document.querySelector("#search");
// Récupère le corps du tableau (<tbody>) où seront affichées les voitures garées.
const rows = document.querySelector("#vehicleRows");
// Récupère le paragraphe servant à afficher les messages de confirmation ou d'erreur.
const message = document.querySelector("#message");

// Déclare la fonction chargée de récupérer les véhicules sauvegardés dans le navigateur.
function loadVehicles() {
  // Essaie d'exécuter le code suivant (permet d'éviter un blocage si les données sont corrompues).
  try {
    // Récupère le texte sauvegardé dans le navigateur et le reconvertit en données JavaScript.
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    // Renvoie la liste récupérée si c'est bien un tableau valide, sinon renvoie un tableau vide [].
    return Array.isArray(saved) ? saved : [];
  // Capture l'erreur si la lecture de la mémoire échoue.
  } catch {
    // Renvoie un tableau vide par sécurité en cas de problème de lecture.
    return [];
  // Ferme le bloc de gestion d'erreur.
  }
// Ferme la fonction de chargement.
}

// Déclare la fonction qui sauvegarde la liste actuelle des véhicules dans le navigateur.
function saveVehicles() {
  // Convertit le tableau des véhicules en texte (JSON) et l'enregistre dans le stockage local.
  localStorage.setItem(STORAGE_KEY, JSON.stringify(vehicles));
// Ferme la fonction de sauvegarde.
}

// Déclare la fonction qui cherche la première place de parking libre (en partant de la place n°1).
function findFreePlace() {
  // Crée un tableau contenant uniquement les numéros des places actuellement occupées.
  const occupied = vehicles.map(vehicle => vehicle.place);
  // Parcourt tous les numéros de places possibles de 1 jusqu'à 20 (CAPACITY).
  for (let place = 1; place <= CAPACITY; place++) {
    // Si le numéro testé ne figure pas dans la liste des places occupées, on renvoie ce numéro.
    if (!occupied.includes(place)) return place;
  // Ferme la boucle de vérification des places.
  }
  // Renvoie "null" si la boucle est terminée et qu'aucune place libre n'a été trouvée.
  return null; 
// Ferme la fonction de recherche de place.
}

// Déclare la fonction permettant d'afficher un message à l'utilisateur (en vert ou en rouge).
function showMessage(text, isError = false) {
  // Insère le texte du message dans le paragraphe prévu à cet effet.
  message.textContent = text;
  // Ajoute la classe CSS "error" (texte rouge) si "isError" est vrai, sinon l'enlève (texte vert).
  message.classList.toggle("error", isError);
// Ferme la fonction d'affichage des messages.
}

// Déclare la fonction qui met à jour les 3 compteurs en haut de la page.
function renderStats() {
  // Affiche la capacité totale (20) dans la première carte.
  document.querySelector("#totalPlaces").textContent = CAPACITY;
  // Affiche le nombre actuel de voitures garées dans la deuxième carte.
  document.querySelector("#occupiedPlaces").textContent = vehicles.length;
  // Calcule et affiche le nombre de places restantes dans la troisième carte.
  document.querySelector("#freePlaces").textContent = CAPACITY - vehicles.length;
// Ferme la fonction des statistiques.
}

// Déclare la fonction qui construit et affiche le tableau des véhicules présents.
function renderVehicles() {
  // Récupère le texte tapé dans la barre de recherche, sans espaces inutiles et en majuscules.
  const query = searchInput.value.trim().toUpperCase();
  // Crée une liste filtrée contenant uniquement les véhicules dont la plaque correspond à la recherche.
  const filtered = vehicles.filter(vehicle =>
    // Vérifie si la plaque du véhicule contient les lettres tapées dans la recherche.
    vehicle.plate.includes(query)
  // Ferme le filtre de recherche.
  );
  
  // Vide complètement le tableau HTML avant de le reconstruire avec les données à jour.
  rows.innerHTML = "";
  
  // Parcourt chaque véhicule de la liste filtrée pour créer sa ligne dans le tableau.
  filtered.forEach(vehicle => {
    // Crée une nouvelle ligne de tableau HTML (<tr>).
    const tr = document.createElement("tr");
    
    // Prépare un tableau contenant les 4 informations à afficher dans les colonnes de cette ligne.
    const values = [
      // Formate le numéro de place avec un "P-" et un zéro devant si besoin (ex: "P-01").
      `P-${String(vehicle.place).padStart(2, "0")}`,
      // Ajoute le numéro de la plaque d'immatriculation.
      vehicle.plate,
      // Ajoute le nom du conducteur, ou un tiret "—" s'il n'a pas été renseigné.
      vehicle.driver || "—",
      // Convertit la date d'entrée enregistrée en un format français lisible (date et heure).
      new Date(vehicle.entryTime).toLocaleString("fr-FR")
    // Ferme la liste des 4 valeurs.
    ];
    
    // Parcourt chacune de ces 4 valeurs pour créer les cellules de la ligne.
    values.forEach(value => {
      // Crée une cellule de tableau HTML (<td>).
      const td = document.createElement("td");
      // Insère la valeur sous forme de texte brut (sécurité qui empêche l'injection de code HTML).
      td.textContent = value;
      // Ajoute cette cellule dans la ligne actuelle du tableau.
      tr.appendChild(td);
    // Ferme la boucle de création des 4 cellules.
    });
    
    // Crée une 5ème cellule (<td>) qui contiendra le bouton d'action.
    const actionCell = document.createElement("td");
    // Crée un élément bouton HTML (<button>).
    const button = document.createElement("button");
    // Écrit le texte "Sortie" sur le bouton.
    button.textContent = "Sortie";
    // Applique la classe CSS "exit" pour colorer le bouton en rouge.
    button.className = "exit";
    // Précise qu'il s'agit d'un simple bouton (pour éviter qu'il ne soumette un formulaire par erreur).
    button.type = "button";
    // Déclenche la fonction de sortie pour ce véhicule précis lorsqu'on clique sur le bouton.
    button.addEventListener("click", () => leaveParking(vehicle.id));
    // Place le bouton rouge à l'intérieur de la 5ème cellule.
    actionCell.appendChild(button);
    // Ajoute cette 5ème cellule à la fin de la ligne actuelle (<tr>).
    tr.appendChild(actionCell);
    // Ajoute la ligne complète dans le corps du tableau (<tbody>) visible sur la page.
    rows.appendChild(tr);
  // Ferme la boucle qui parcourt les véhicules filtrés.
  });
  
  // Cache le message "Aucun véhicule..." s'il y a au moins une ligne affichée, sinon l'affiche.
  document.querySelector("#emptyState").hidden = filtered.length > 0;
// Ferme la fonction d'affichage du tableau.
}

// Écoute l'envoi du formulaire lorsqu'on clique sur "Enregistrer le véhicule".
entryForm.addEventListener("submit", event => {
  // Empêche le rechargement automatique de la page web lors de la validation du formulaire.
  event.preventDefault();
  
  // Récupère la plaque saisie, enlève les espaces autour et la met en majuscules.
  const plate = plateInput.value.trim().toUpperCase();
  // Récupère le nom du conducteur saisi en enlevant les espaces inutiles autour.
  const driver = driverInput.value.trim();
  
  // Vérifie si le champ de la plaque d'immatriculation est vide.
  if (!plate) {
    // Affiche un message d'erreur en rouge demandant de saisir une plaque.
    showMessage("Veuillez saisir une immatriculation.", true);
    // Arrête immédiatement l'exécution de la fonction.
    return;
  // Ferme la condition de vérification de saisie.
  }
  
  // Vérifie si une voiture avec exactement la même plaque est déjà présente dans le parking.
  if (vehicles.some(vehicle => vehicle.plate === plate)) {
    // Affiche un message d'erreur en rouge indiquant que ce véhicule est déjà garé.
    showMessage("Ce véhicule est déjà enregistré.", true);
    // Arrête immédiatement l'exécution de la fonction.
    return;
  // Ferme la condition de vérification des doublons.
  }
  
  // Cherche le numéro de la première place libre disponible.
  const place = findFreePlace();
  // Vérifie si aucune place n'a été trouvée (le parking est plein).
  if (place === null) {
    // Affiche un message d'erreur en rouge indiquant que le parking est complet.
    showMessage("Parking complet : aucune place libre.", true);
    // Arrête immédiatement l'exécution de la fonction.
    return;
  // Ferme la condition de vérification de capacité.
  }
  
  // Ajoute le nouveau véhicule sous forme d'objet dans le tableau des véhicules présents.
  vehicles.push({
    // Génère un identifiant unique aléatoire et sécurisé pour reconnaître ce véhicule.
    id: crypto.randomUUID(),
    // Enregistre le numéro de plaque d'immatriculation.
    plate,
    // Enregistre le nom du conducteur.
    driver,
    // Enregistre le numéro de la place attribuée.
    place,
    // Enregistre la date et l'heure exactes du moment de l'entrée (au format standard ISO).
    entryTime: new Date().toISOString()
  // Ferme l'ajout du véhicule dans le tableau.
  });
  
  // Sauvegarde la nouvelle liste des véhicules dans la mémoire du navigateur.
  saveVehicles();
  // Met à jour l'affichage des compteurs et du tableau sur la page.
  render();
  // Vide les champs du formulaire pour permettre une nouvelle saisie propre.
  entryForm.reset();
  // Affiche un message vert confirmant l'enregistrement et indiquant la place attribuée.
  showMessage(`Entrée enregistrée. Place attribuée : P-${place}.`);
// Ferme l'écouteur d'événement du formulaire.
});

// Déclare la fonction permettant de faire sortir un véhicule grâce à son identifiant unique.
function leaveParking(vehicleId) {
  // Cherche dans la liste le véhicule qui possède cet identifiant.
  const vehicle = vehicles.find(item => item.id === vehicleId);
  // Si le véhicule est introuvable, arrête la fonction par sécurité.
  if (!vehicle) return;
  
  // Recrée la liste des véhicules en gardant tous les véhicules sauf celui qui vient de sortir.
  vehicles = vehicles.filter(item => item.id !== vehicleId);
  // Sauvegarde la nouvelle liste mise à jour dans le navigateur.
  saveVehicles();
  // Rafraîchit les compteurs et le tableau à l'écran.
  render();
  // Affiche un message vert confirmant la sortie du véhicule et la libération de sa place.
  showMessage(`Sortie enregistrée pour ${vehicle.plate}. Place libérée.`);
// Ferme la fonction de sortie de véhicule.
}

// Relance l'affichage du tableau en temps réel à chaque lettre tapée dans la barre de recherche.
searchInput.addEventListener("input", renderVehicles);

// Déclare une fonction générale chargée de rafraîchir toute l'interface d'un seul coup.
function render() {
  // Met à jour les 3 cartes de statistiques.
  renderStats();
  // Met à jour la liste des véhicules dans le tableau.
  renderVehicles();
// Ferme la fonction générale de rafraîchissement.
}

// Appelle la fonction une première fois au chargement de la page pour afficher les données sauvegardées.
render();