#!/usr/bin/env python3
"""
Fix domain replacements that were incorrectly replaced.
Replace "Jordan Lago Media.com" with "jordanlago.com"
"""

import os
import re
from pathlib import Path

ROOT_DIR = Path(__file__).parent

def fix_domain_in_file(file_path):
    """Fix domain replacements in a single file."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        
        # Fix the incorrect domain replacements
        content = content.replace('Jordan Lago Media.com', 'jordanlago.com')
        
        if content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"✅ Fixed: {file_path}")
            return True
        return False
            
    except Exception as e:
        print(f"❌ Error: {file_path}: {e}")
        return False

def find_html_files():
    """Find all HTML files to process."""
    html_files = []
    
    for file in ROOT_DIR.glob('*.html'):
        if file.name != 'index.html':
            html_files.append(file)
    
    work_dir = ROOT_DIR / 'work'
    if work_dir.exists():
        for file in work_dir.glob('*.html'):
            if not any(x in file.name for x in ['.bak', '.backup', '.working']):
                html_files.append(file)
    
    return sorted(html_files)

def main():
    print("Fixing domain replacements...")
    html_files = find_html_files()
    
    fixed = 0
    for file in html_files:
        if fix_domain_in_file(file):
            fixed += 1
    
    print(f"\n✅ Fixed {fixed} files")

if __name__ == "__main__":
    main()




