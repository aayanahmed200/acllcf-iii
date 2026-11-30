import io

DEST = 'https://www.google.com/maps/dir/?api=1&destination=31.5516555,74.3463241'


def read(path):
    with io.open(path, encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')


def write(path, text):
    with io.open(path, 'w', encoding='utf-8', newline='') as f:
        f.write(text)


def patch(path, pairs):
    text = read(path)
    for old, new in pairs:
        if text.count(old) != 1:
            raise SystemExit(f'anchor x{text.count(old)} in {path}: {old[:60]!r}')
        text = text.replace(old, new)
    write(path, text)
    print('patched', path)


# Home: canonical metadata and the precise directions link
patch('app/page.jsx', [
    (
        "import Link from 'next/link';\n",
        "import Link from 'next/link';\n\nexport const metadata = {\n  alternates: { canonical: '/' }\n};\n"
    ),
    (
        'href="https://maps.google.com/?q=Aitchison+College+Lahore"',
        'href="' + DEST + '"'
    )
])

# Contact: exact destination plus an embedded map
patch('app/contact/page.jsx', [
    (
        "  title: 'Contact & Venue',",
        "  title: 'Contact & Venue',\n  alternates: { canonical: '/contact' },"
    ),
    (
        'href="https://maps.google.com/?q=Aitchison+College+Lahore"',
        'href="' + DEST + '"'
    ),
    (
        """              <p>
                Staff access to the scoring workspace is invitation-only. Write to the
                festival email above for access or result queries.
              </p>
            </div>
          </div>
        </div>""",
        """              <p>
                Staff access to the scoring workspace is invitation-only. Write to the
                festival email above for access or result queries.
              </p>
            </div>
          </div>

          <div className="map-frame">
            <iframe
              title="Map showing Aitchison College, Lahore"
              src="https://www.google.com/maps?q=31.5516555,74.3463241&z=16&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>"""
    )
])

for path, title, canonical in [
    ('app/about/page.jsx', "  title: 'About the Festival',", '/about'),
    ('app/wings/page.jsx', "  title: 'The Five Wings',", '/wings'),
    ('app/leaderboard/page.jsx', "  title: 'Live Team & Delegation Standings',", '/leaderboard'),
    ('app/privacy/page.jsx', "  title: 'Privacy Notice',", '/privacy'),
    ('app/terms/page.jsx', "  title: 'Website Terms',", '/terms'),
]:
    patch(path, [(
        title,
        title + f"\n  alternates: {{ canonical: '{canonical}' }},"
    )])

# Staff area should never be indexed
patch('app/admin/page.jsx', [
    (
        "  title: 'Staff Access',",
        "  title: 'Staff Access',\n  alternates: { canonical: '/admin' },\n  robots: { index: false, follow: false },"
    )
])
