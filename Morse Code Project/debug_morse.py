#!/usr/bin/env python3
"""Debug script to find morse segmentation for known valid solutions."""

# Morse code dictionary
MORSE_TO_LETTER = {
    '.-': 'A', '-...': 'B', '-.-.': 'C', '-..': 'D', '.': 'E',
    '..-.': 'F', '--.': 'G', '....': 'H', '..': 'I', '.---': 'J',
    '-.-': 'K', '.-..': 'L', '--': 'M', '-.': 'N', '---': 'O',
    '.--.': 'P', '--.-': 'Q', '.-.': 'R', '...': 'S', '-': 'T',
    '..-': 'U', '...-': 'V', '.--': 'W', '-..-': 'X', '-.--': 'Y',
    '--..': 'Z', '-----': '0', '.----': '1', '..---': '2', 
    '...--': '3', '....-': '4', '.....': '5', '-....': '6',
    '--...': '7', '---..': '8', '----.': '9'
}

morse_code = "-.......--.--..-..........----........-..-.-.-----.-....--.--.---.-.-.--.--.....--.-......-...-.-....--.--"

known_letter_sequences = [
    "THESTARISNEAROURMOON",
    "SEETHEGREATSTONEHILL",
    "NEARTHEHIGHOLDTREE",
    "THATNIGHTISAWTHEMOON"
]

print(f"Morse code: {morse_code}")
print(f"Length: {len(morse_code)} characters\n")

def find_all_segmentations_recursive(morse_code, target_prefix, pos=0, depth=0):
    """Recursively find all ways to segment morse to produce target."""
    if depth > 100:  # Prevent infinite recursion
        return []
    
    if pos == len(morse_code):
        if target_prefix == "":
            return [[]]
        else:
            return []  # Leftover morse or target
    
    if target_prefix == "":
        return []  # Target fully matched but morse remains
    
    results = []
    target_letter = target_prefix[0]
    
    # Find all morse patterns that produce this letter
    candidates = [pattern for pattern, letter in MORSE_TO_LETTER.items() if letter == target_letter]
    
    for pattern in candidates:
        if morse_code[pos:].startswith(pattern):
            sub_results = find_all_segmentations_recursive(morse_code, target_prefix[1:], pos + len(pattern), depth + 1)
            for path in sub_results:
                results.append([f"{target_letter}({pattern})"] + path)
    
    return results

print("\nSearching for ALL possible segmentations...\n")

for target in known_letter_sequences:
    print(f"Target: {target}")
    segmentations = find_all_segmentations_recursive(morse_code, target)
    
    if segmentations:
        print(f"  ✓ Found {len(segmentations)} possible segmentation(s)!")
        for i, seg in enumerate(segmentations[:3]):  # Show first 3
            print(f"    Option {i+1}: {' '.join(seg[:min(10, len(seg))])}")
            if len(seg) > 10:
                print(f"              ... ({len(seg)} total)")
    else:
        print(f"  ✗ No segmentations found")
    print()
