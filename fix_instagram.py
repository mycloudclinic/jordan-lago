#!/usr/bin/env python3
"""
Fix Instagram handle from lo2s_ to jordanlagoo
"""

import re
from pathlib import Path

ROOT_DIR = Path(__file__).parent

def fix_instagram_in_file(file_path):
    """Fix Instagram handle in a single file."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        
        # Fix Instagram handle (case-insensitive)
        content = re.sub(r'instagram\.com/lo2s_/?', 'instagram.com/jordanlagoo', content, flags=re.IGNORECASE)
        content = re.sub(r'@lo2s_', '@jordanlagoo', content, flags=re.IGNORECASE)
        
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
    """Find all HTML files."""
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
    print("Fixing Instagram handles...")
    html_files = find_html_files()
    
    fixed = 0
    for file in html_files:
        if fix_instagram_in_file(file):
            fixed += 1
    
    print(f"\n✅ Fixed {fixed} files")

if __name__ == "__main__":
    main()




