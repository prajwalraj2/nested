import io, re

TITLES = {}  # filled from DB dump below
LINKS = {
'contentwriting': {
 '1':  [('jobroles','Job Roles')],
 '2':  [('grammar','Grammar'),('writerstoolkit',"Writer's Toolkit")],
 '3':  [('researchtools','Research Tools'),('researchreport','Research Reports')],
 '4':  [('headlines','Headlines')],
 '5':  [('creativewriting','Creative Writing')],
 '6':  [('seo','SEO'),('keywordresearch','Keyword Research'),('seotools','SEO Tools')],
 '7':  [('plagiarismtools','Plagiarism Tools')],
 '8':  [('websitewriting','Website Writing'),('newsletters','Newsletters')],
 '9':  [('aitools','AI Tools'),('aiprompts','AI Prompts'),('llms','LLMs')],
 '10': [('cms','CMS')],
 '12': [('portfoliobuilding','Portfolio Building'),('medium','Medium')],
 '13': [('findingclients','Finding &amp; Acquiring Clients'),('freelanceplatforms','Freelance Platforms'),
        ('waysofmonetization','Ways of Monetization'),('contract','Contracts')],
 '14': [('niches','Niches')],
},
'copywriting': {
 '1':  [('blogs','Blogs')],
 '2':  [('researchtools','Research Tools'),('competitorresearch','Competitor Research'),
        ('landingpageteardowns','Landing Page Teardowns')],
 '3':  [('questionaries','Questionnaires')],
 '4':  [('books','Books')],
 '5':  [('writerstoolkit',"Writer's Toolkit")],
 '6':  [('inspirations','Inspirations'),('adslibraries','Ads Libraries')],
 '8':  [('landingpage','Landing Page Copy'),('emailcopy','Email Copy'),('adscopy','Ads Copy'),
        ('salescopy','Sales Copy'),('webcopy','Web Copy')],
 '10': [('keywordresearch','Keyword Research')],
 '12': [('aitools','AI Tools'),('aiprompts','AI Prompts'),('llms','LLMs')],
 '13': [('portfoliobuilding','Portfolio Building')],
 '14': [('findingclients','Finding &amp; Acquiring Clients'),('freelanceplatforms','Freelance Platforms'),
        ('waysofmonetization','Ways of Monetization'),('contract','Contracts'),
        ('definingservices','Defining Services')],
},
}

for dom, steps in LINKS.items():
    p = f'Roadmap/content/{dom}.md'
    t = io.open(p, encoding='utf-8').read()
    added = 0
    for num, pages in steps.items():
        items = '\n'.join(f'  <li><a href="/domain/{dom}/{s}">{title}</a></li>' for s, title in pages)
        block = f'\n\n<h3>Where to go deeper</h3>\n<ul>\n{items}\n</ul>'
        # find that step's html fence and append before its closing ```
        pat = re.compile(r'(^### ' + num + r' · .*?```html\n.*?)(\n```)', re.S | re.M)
        m = pat.search(t)
        assert m, f'{dom} step {num} not found'
        t = t[:m.end(1)] + block + t[m.end(1):]
        added += 1
    io.open(p, 'w', encoding='utf-8').write(t)
    print(f'{dom}: added "Where to go deeper" to {added} sheets')
