import json
import random

base_ingredients = [
    ('Chicken Breast', 1, 'lb', 'none', ['Tofu', 'Tempeh']),
    ('Salmon Fillet', 1, 'lb', 'fish', ['Tofu', 'Chickpeas']),
    ('Quinoa', 1, 'cup', 'none', ['Brown rice', 'Couscous']),
    ('Sweet Potato', 2, 'cups', 'none', ['Butternut squash']),
    ('Black Beans', 1, 'cup', 'none', ['Kidney beans', 'Chickpeas']),
    ('Bell Pepper', 1, 'medium', 'none', []),
    ('Onion', 1, 'medium', 'none', []),
    ('Garlic', 3, 'cloves', 'none', []),
    ('Olive oil', 2, 'tbsp', 'none', ['Canola oil']),
    ('Soy sauce', 2, 'tbsp', 'soy', ['Tamari', 'Coconut aminos']),
    ('Milk', 1, 'cup', 'dairy', ['Almond milk', 'Oat milk']),
    ('Egg', 2, 'large', 'eggs', ['Flax egg']),
    ('Butter', 1, 'tbsp', 'dairy', ['Vegan butter']),
    ('Flour', 1, 'cup', 'gluten', ['Gluten-free flour']),
    ('Almonds', 0.5, 'cup', 'nuts', ['Pumpkin seeds']),
    ('Shrimp', 1, 'lb', 'shellfish', ['Mushrooms']),
    ('Tomato', 2, 'medium', 'none', []),
    ('Basil', 0.25, 'cup', 'none', []),
    ('Coconut milk', 1, 'cup', 'none', ['Soy milk']),
]

recipes = []
for i in range(1, 51):
    main = random.choice(['Chicken', 'Salmon', 'Quinoa', 'Sweet Potato', 'Black Beans', 'Tofu', 'Beef', 'Pork', 'Lentils', 'Mushrooms', 'Pumpkin', 'Eggplant'])
    kind = random.choice(['Bowl', 'Skillet', 'Stew', 'Wrap', 'Pasta', 'Curry', 'Taco', 'Burger'])
    title = f'{main} {kind}'
    description = f'{kind} with {main.lower()} and fresh veggies.'
    prep = random.randint(5, 20)
    cook = random.randint(10, 45)
    servings = random.choice([2, 3, 4, 6])
    tags = []
    if main.lower() in ['quinoa', 'black beans', 'tofu', 'lentils', 'mushrooms', 'eggplant', 'pumpkin']:
        tags.append('vegan')
    if main.lower() in ['chicken', 'beef', 'pork', 'salmon', 'shrimp']:
        tags.append('contains meat')

    ingredients = []
    ingredient_samples = random.sample(base_ingredients, 6)
    for name, qty, unit, allergen, alt in ingredient_samples:
        qty_val = qty
        if isinstance(qty, (int, float)):
            if random.random() < 0.3:
                qty_val = round(qty * random.uniform(0.7, 1.5), 2)
            else:
                qty_val = qty
        ingredients.append({
            'name': name,
            'quantity': qty_val,
            'unit': unit,
            'allergen': allergen,
            'alternatives': alt,
        })

    instructions = [
        f'1. Prepare the {main.lower()} and vegetables.',
        f'2. Cook {main.lower()} as directed.',
        '3. Add seasoning and mix thoroughly.',
        '4. Serve warm and enjoy.',
    ]

    recipes.append({
        'id': str(i),
        'name': title,
        'description': description,
        'prepTime': prep,
        'cookTime': cook,
        'servings': servings,
        'tags': tags or ['easy'],
        'ingredients': ingredients,
        'instructions': instructions,
    })

with open('data/recipes.json', 'w', encoding='utf8') as f:
    json.dump(recipes, f, indent=2)

print('Wrote', len(recipes), 'recipes to data/recipes.json')
