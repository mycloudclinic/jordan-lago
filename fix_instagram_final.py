#!/usr/bin/env python3
"""
Fix Instagram URLs that were incorrectly replaced
"""

import re
from pathlib import Path

ROOT_DIR = Path(__file__).parent

def fix_file(file_path):
    """Fix Instagram URLs in a single file."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        
        # Fix Instagram URLs that got incorrectly replaced
        # from "www.instagram.com/Jordan Lago Media_/" to "www.instagram.com/jordanlagoo"
        content = re.sub(r'instagram\.com/Jordan Lago Media_/?', 'instagram.com/jordanlagoo', content)
        
        if content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"✅ Fixed: {file_path.relative_to(ROOT_DIR)}")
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
    print("Fixing Instagram URLs...")
    html_files = find_html_files()
    
    fixed = 0
    for file in html_files:
        if fix_file(file):
            fixed += 1
    
    print(f"\n✅ Fixed {fixed} files")

if __name__ == "__main__":
    main()




