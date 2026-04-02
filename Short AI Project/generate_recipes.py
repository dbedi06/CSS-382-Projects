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
    ('Beef', 1, 'lb', 'none', ['Mushrooms', 'Lentils']),
    ('Pork', 1, 'lb', 'none', ['Tempeh', 'Mushrooms']),
    ('Lentils', 1, 'cup', 'none', ['Black Beans', 'Chickpeas']),
    ('Mushrooms', 1, 'cup', 'none', ['Eggplant', 'Tofu']),
    ('Pumpkin', 2, 'cups', 'none', ['Squash', 'Sweet Potato']),
    ('Eggplant', 1, 'medium', 'none', ['Zucchini', 'Tofu']),
    ('Tofu', 1, 'cup', 'soy', ['Tempeh', 'Chickpeas']),
    ('Tomato', 2, 'medium', 'none', []),
    ('Basil', 0.25, 'cup', 'none', []),
    ('Coconut milk', 1, 'cup', 'none', ['Soy milk']),
]

recipes = []
main_ingredient_map = {
    'chicken': 'Chicken Breast',
    'salmon': 'Salmon Fillet',
    'quinoa': 'Quinoa',
    'sweet potato': 'Sweet Potato',
    'black beans': 'Black Beans',
    'tofu': 'Tofu',
    'beef': 'Beef',
    'pork': 'Pork',
    'lentils': 'Lentils',
    'mushrooms': 'Mushrooms',
    'pumpkin': 'Pumpkin',
    'eggplant': 'Eggplant',
}

for i in range(1, 51):
    main = random.choice(list(main_ingredient_map.keys()))
    kind = random.choice(['Bowl', 'Skillet', 'Stew', 'Wrap', 'Pasta', 'Curry', 'Taco', 'Burger'])
    title = f'{main.title()} {kind}'
    description = f'{kind} featuring {main.title()} with seasonal vegetables and a flavorful sauce.'
    prep = random.randint(8, 25)
    cook = random.randint(10, 60)
    servings = random.choice([2, 3, 4, 6])

    tags = []
    if main in ['quinoa', 'black beans', 'tofu', 'lentils', 'mushrooms', 'eggplant', 'pumpkin']:
        tags.append('vegan')
        tags.append('vegetarian')
    else:
        tags.append('contains meat')

    if main in ['chicken', 'beef', 'pork', 'salmon', 'shrimp']:
        tags.append('protein-rich')

    main_ingredient_name = main_ingredient_map[main]

    ingredients = []
    # ensure main ingredient is included and other ingredients are complementary
    other_candidates = [item for item in base_ingredients if item[0].lower() != main_ingredient_name.lower()]
    ingredient_samples = [item for item in base_ingredients if item[0].lower() == main_ingredient_name.lower()]
    ingredient_samples += random.sample(other_candidates, 5)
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
        f'Preheat the oven or skillet and chop all vegetables for the {main.lower()} {kind.lower()}.',
        f'Season the {main.lower()} with salt, pepper, and choice of herbs.',
        f'Cook the {main.lower()} over medium heat according to type (sear chicken/salmon, simmer veggies for tofu/beans).',
        f'Sauté the other ingredients (onion, garlic, peppers, etc.) until fragrant and softened.',
        f'Combine everything, add sauces, and simmer for 5-10 minutes until flavors blend.',
        'Taste and adjust seasoning, then plate with your preferred garnishes.',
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
