const express = require('express');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'data', 'recipes.db');
const JSON_PATH = path.join(__dirname, 'data', 'recipes.json');

function initDb(callback) {
  const db = new sqlite3.Database(DB_PATH);

  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS recipes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      prepTime INTEGER,
      cookTime INTEGER,
      servings INTEGER,
      tags TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS ingredients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipeId TEXT,
      name TEXT,
      quantity TEXT,
      unit TEXT,
      allergen TEXT,
      alternatives TEXT,
      FOREIGN KEY(recipeId) REFERENCES recipes(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS instructions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipeId TEXT,
      stepNumber INTEGER,
      text TEXT,
      FOREIGN KEY(recipeId) REFERENCES recipes(id)
    )`);

    if (!fs.existsSync(JSON_PATH)) {
      console.error('recipes.json not found at', JSON_PATH);
      callback(db);
      return;
    }

    const jsonData = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));

    db.run('DELETE FROM instructions');
    db.run('DELETE FROM ingredients');
    db.run('DELETE FROM recipes');

    const insertRecipe = db.prepare(`INSERT INTO recipes (id, name, description, prepTime, cookTime, servings, tags) VALUES (?, ?, ?, ?, ?, ?, ?)`);
    const insertIngredient = db.prepare(`INSERT INTO ingredients (recipeId, name, quantity, unit, allergen, alternatives) VALUES (?, ?, ?, ?, ?, ?)`);
    const insertInstruction = db.prepare(`INSERT INTO instructions (recipeId, stepNumber, text) VALUES (?, ?, ?)`);

    jsonData.forEach((recipe) => {
      insertRecipe.run(recipe.id, recipe.name, recipe.description, recipe.prepTime, recipe.cookTime, recipe.servings, JSON.stringify(recipe.tags || []));
      (recipe.ingredients || []).forEach((ing) => {
        const quantity = typeof ing.quantity === 'number' ? String(ing.quantity) : (ing.quantity || '');
        insertIngredient.run(recipe.id, ing.name, quantity, ing.unit, ing.allergen || 'none', JSON.stringify(ing.alternatives || []));
      });
      (recipe.instructions || []).forEach((step, idx) => {
        insertInstruction.run(recipe.id, idx + 1, step);
      });
    });

    insertRecipe.finalize();
    insertIngredient.finalize();
    insertInstruction.finalize();

    console.log('Database seeded with recipes from JSON.');
    callback(db);
  });
}

app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get('/api/recipes', (req, res) => {
  const db = new sqlite3.Database(DB_PATH);
  const includeDetails = req.query.detail === '1';

  db.all('SELECT * FROM recipes', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      db.close();
      return;
    }

    const recipes = rows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      prepTime: row.prepTime,
      cookTime: row.cookTime,
      servings: row.servings,
      tags: JSON.parse(row.tags || '[]')
    }));

    if (!includeDetails) {
      res.json(recipes);
      db.close();
      return;
    }

    const requests = recipes.map((recipe) => new Promise((resolve, reject) => {
      db.all('SELECT * FROM ingredients WHERE recipeId = ?', recipe.id, (ingErr, ingRows) => {
        if (ingErr) return reject(ingErr);
        db.all('SELECT text FROM instructions WHERE recipeId = ? ORDER BY stepNumber', recipe.id, (instErr, instRows) => {
          if (instErr) return reject(instErr);

          recipe.ingredients = ingRows.map((ing) => ({
            name: ing.name,
            quantity: isNaN(Number(ing.quantity)) ? ing.quantity : Number(ing.quantity),
            unit: ing.unit,
            allergen: ing.allergen,
            alternatives: JSON.parse(ing.alternatives || '[]')
          }));
          recipe.instructions = instRows.map((ins) => ins.text);
          resolve();
        });
      });
    }));

    Promise.all(requests)
      .then(() => {
        res.json(recipes);
        db.close();
      })
      .catch((loadErr) => {
        res.status(500).json({ error: loadErr.message });
        db.close();
      });
  });
});

app.get('/api/recipes/:id', (req, res) => {
  const db = new sqlite3.Database(DB_PATH);
  const recipeId = req.params.id;

  db.get('SELECT * FROM recipes WHERE id = ?', recipeId, (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      db.close();
      return;
    }

    if (!row) {
      res.status(404).json({ error: 'Recipe not found' });
      db.close();
      return;
    }

    const recipe = {
      id: row.id,
      name: row.name,
      description: row.description,
      prepTime: row.prepTime,
      cookTime: row.cookTime,
      servings: row.servings,
      tags: JSON.parse(row.tags || '[]')
    };

    db.all('SELECT * FROM ingredients WHERE recipeId = ?', recipeId, (ingErr, ingRows) => {
      if (ingErr) {
        res.status(500).json({ error: ingErr.message });
        db.close();
        return;
      }

      recipe.ingredients = ingRows.map((ing) => ({
        name: ing.name,
        quantity: isNaN(Number(ing.quantity)) ? ing.quantity : Number(ing.quantity),
        unit: ing.unit,
        allergen: ing.allergen,
        alternatives: JSON.parse(ing.alternatives || '[]')
      }));

      db.all('SELECT text FROM instructions WHERE recipeId = ? ORDER BY stepNumber', recipeId, (instErr, instRows) => {
        if (instErr) {
          res.status(500).json({ error: instErr.message });
          db.close();
          return;
        }

        recipe.instructions = instRows.map((ins) => ins.text);
        res.json(recipe);
        db.close();
      });
    });
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

if (process.argv.includes('--seed')) {
  initDb((db) => db.close());
} else {
  initDb((db) => {
    db.close();
    app.listen(PORT, () => {
      console.log(`Recipe Explorer backend running: http://localhost:${PORT}`);
      console.log('API endpoints: /api/recipes, /api/recipes/:id');
    });
  });
}
