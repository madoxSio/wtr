# Suivi de commandes en temps réel

Petite boutique en ligne avec suivi des commandes en direct. Les commandes sont gérées par une API REST, et les changements sont poussés au navigateur en Server-Sent Events (SSE), sans rechargement de page.

Stack : Node.js 24, Express 5, TypeScript, JsonDB pour le stockage.

## Lancer le projet

Il suffit d'avoir Docker :

```bash
docker compose up --build -d
```

L'application répond ensuite sur http://localhost:3000.

- `http://localhost:3000` : liste des produits et des commandes, avec un formulaire pour commander et des boutons pour expédier, livrer ou annuler.
- `http://localhost:3000/track.html?id=1` : page de suivi de la commande n°1.

Les données sont enregistrées dans un volume Docker, elles sont donc conservées après un redémarrage. Pour tout remettre à zéro :

```bash
docker compose down -v
```

### Sans Docker

```bash
npm install
npm run dev
```

Pour tester la livraison automatique sans attendre 20 secondes, on peut réduire le délai :

```bash
DELIVERY_DELAY_MS=5000 npm run dev
```

## Données de départ

Au premier lancement, la base est remplie avec :

| Utilisateurs | Produits (stock) |
|---|---|
| 1 - Alice Martin | 1 - Clavier mécanique (10) |
| 2 - Bruno Leroy | 2 - Souris sans fil (5) |
| | 3 - Écran 27 pouces (3) |

## Fonctionnement d'une commande

```
preparing  →  shipped  →  delivered
    ↓
cancelled
```

- Une commande démarre en `preparing` et le stock du produit diminue.
- Elle avance d'un statut à la fois, sans retour en arrière.
- Elle peut être annulée seulement en `preparing`, et le stock est alors rendu.
- 20 secondes après `shipped`, le serveur la passe tout seul en `delivered`. Ça marche aussi si le serveur redémarre entre-temps.
- Une commande annulée n'est pas supprimée, elle garde le statut `cancelled`.

## API REST

Toutes les routes sont préfixées par `/api`. Les réponses sont en JSON. En cas d'erreur, le corps est de la forme :

```json
{ "error": "Insufficient stock for product 3" }
```

### Utilisateurs et produits

| Méthode | Route | Description | Codes |
|---|---|---|---|
| GET | `/api/users` | Liste des utilisateurs | 200 |
| GET | `/api/products` | Liste des produits avec leur stock | 200 |

### Commandes

| Méthode | Route | Description | Codes |
|---|---|---|---|
| GET | `/api/orders` | Liste des commandes | 200 |
| GET | `/api/orders/:id` | Détail d'une commande | 200, 400, 404 |
| POST | `/api/orders` | Créer une commande | 201, 400, 404, 409 |
| PATCH | `/api/orders/:id` | Changer le statut (avancer ou annuler) | 200, 400, 404, 409 |

#### Créer une commande

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"userId": 1, "productId": 2, "quantity": 1}'
```

Les trois champs sont obligatoires et doivent être des entiers positifs.

Réponse `201` :

```json
{
  "id": 1,
  "userId": 1,
  "productId": 2,
  "quantity": 1,
  "status": "preparing",
  "createdAt": "2026-12-01T14:00:00.000Z"
}
```

| Code | Quand |
|---|---|
| 400 | Champ manquant, pas un entier positif, ou JSON invalide |
| 404 | L'utilisateur ou le produit n'existe pas |
| 409 | Stock insuffisant |

#### Changer le statut

```bash
# expédier
curl -X PATCH http://localhost:3000/api/orders/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "shipped"}'

# annuler
curl -X PATCH http://localhost:3000/api/orders/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "cancelled"}'
```

Valeurs possibles : `shipped`, `delivered`, `cancelled`. La réponse `200` renvoie la commande à jour.

| Code | Quand |
|---|---|
| 400 | Id invalide, ou statut absent ou inconnu |
| 404 | La commande n'existe pas |
| 409 | Transition interdite (retour en arrière, saut d'étape, annulation d'une commande déjà expédiée…) |

## Temps réel (SSE)

| Route | Ce qu'on reçoit |
|---|---|
| `GET /api/stream` | Tous les événements (commandes et stock) |
| `GET /api/orders/:id/stream` | Uniquement les événements de cette commande (404 si elle n'existe pas) |

Le tri du flux d'une commande est fait côté serveur : la page de suivi ne reçoit jamais les événements des autres commandes.

### Événements

| Événement | Quand | Données |
|---|---|---|
| `order.created` | Une commande est créée | la commande |
| `order.status` | Une commande change de statut (expédiée, livrée) | la commande |
| `order.cancelled` | Une commande est annulée | la commande |
| `stock.updated` | Le stock d'un produit change | le produit |

Exemple de message reçu :

```
id: 12
event: order.status
data: {"id":1,"userId":1,"productId":2,"quantity":1,"status":"shipped","createdAt":"..."}
```

On peut écouter un flux directement avec curl :

```bash
curl -N http://localhost:3000/api/orders/1/stream
```

### Connexion et reconnexion

- **Déconnexion** : quand un client ferme l'onglet ou change de page, il est retiré des abonnés. On peut le vérifier avec `GET /health`, qui renvoie le nombre d'abonnés connectés.
- **Rattrapage** : chaque événement a un `id`. Après une coupure, le navigateur renvoie le dernier id reçu (`Last-Event-ID`) et le serveur lui renvoie les événements manqués de sa commande, et seulement ceux-là.
- **Délai de reconnexion** : le serveur envoie `retry: 5000`, le navigateur attend donc 5 secondes avant de se reconnecter.
- **Proxy** : un commentaire `: ping` est envoyé toutes les 15 secondes pour que la connexion ne soit jamais coupée par un proxy qui ferme les connexions inactives au bout de 30 secondes.

## Organisation du code

```
src/
├── domain/        types, statuts et transitions, validation des entrées
├── db/            JsonDB, schéma et données de départ
├── repositories/  accès aux données
├── services/      règles métier des commandes et livraison automatique
├── events/        événements métier et bus d'événements
├── sse/           gestion des abonnés SSE
├── http/          routes Express et gestion des erreurs
├── app.ts
└── server.ts
public/            pages HTML et JavaScript côté client
```
