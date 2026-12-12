#!/usr/bin/env python3
"""
Rebrand script to replace LO2S branding with Jordan Lago Media
across all HTML files while preserving layout and functionality.
"""

import os
import re
from pathlib import Path

# Define the root directory
ROOT_DIR = Path(__file__).parent

# Define replacement mappings
REPLACEMENTS = [
    # Brand name replacements
    (r'LO2S', 'Jordan Lago Media'),
    (r'Lo2s', 'Jordan Lago Media'),
    (r'lo2s', 'jordanlago'),
    
    # Domain replacements
    (r'lo2s\.com', 'jordanlago.com'),
    (r'https://lo2s\.com', 'https://jordanlago.com'),
    (r'http://lo2s\.com', 'http://jordanlago.com'),
    
    # Email replacements
    (r'hello@lo2s\.com', 'jordan@jordanlago.com'),
    
    # Social media replacements
    (r'instagram\.com/lo2s_/', 'instagram.com/jordanlagoo'),
    (r'instagram\.com/lo2s_', 'instagram.com/jordanlagoo'),
    (r'@lo2s_', '@jordanlagoo'),
    
    # LinkedIn - remove the link by replacing with #
    (r'linkedin\.com/company/lo2s/', '#'),
    (r'linkedin\.com/company/lo2s', '#'),
]

def process_file(file_path):
    """Process a single HTML file with all replacements."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        changes_made = []
        
        # Apply all replacements
        for pattern, replacement in REPLACEMENTS:
            matches = re.findall(pattern, content, re.IGNORECASE)
            if matches:
                content = re.sub(pattern, replacement, content, flags=re.IGNORECASE)
                changes_made.append(f"  - Replaced {len(matches)} occurrence(s) of '{pattern}'")
        
        # Only write if changes were made
        if content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"✅ Updated: {file_path}")
            for change in changes_made:
                print(change)
            return True
        else:
            print(f"⏭️  No changes needed: {file_path}")
            return False
            
    except Exception as e:
        print(f"❌ Error processing {file_path}: {e}")
        return False

def find_html_files():
    """Find all HTML files to process, excluding certain directories."""
    exclude_dirs = {
        'httrack_complete',
        'httrack_shkoon',
        'jordanlago.com',
        'node_modules',
        '.next',
        'admin'
    }
    
    html_files = []
    
    # Get HTML files from root
    for file in ROOT_DIR.glob('*.html'):
        if file.name != 'index.html':  # Skip HTTrack index
            html_files.append(file)
    
    # Get HTML files from work directory
    work_dir = ROOT_DIR / 'work'
    if work_dir.exists():
        for file in work_dir.glob('*.html'):
            # Skip backup files
            if not any(x in file.name for x in ['.bak', '.backup', '.working']):
                html_files.append(file)
    
    return sorted(html_files)

def main():
    """Main execution function."""
    print("=" * 60)
    print("Jordan Lago Media Rebrand Script")
    print("=" * 60)
    print()
    
    html_files = find_html_files()
    
    if not html_files:
        print("❌ No HTML files found to process.")
        return
    
    print(f"Found {len(html_files)} HTML files to process:")
    for file in html_files:
        print(f"  - {file.relative_to(ROOT_DIR)}")
    print()
    
    input("Press Enter to continue with the rebrand...")
    print()
    
    updated_count = 0
    for file in html_files:
        if process_file(file):
            updated_count += 1
        print()
    
    print("=" * 60)
    print(f"✅ Rebrand complete!")
    print(f"   Updated {updated_count} of {len(html_files)} files")
    print("=" * 60)

if __name__ == "__main__":
    main()




