from html import escape


def render_top_repos_section(repos):
    """Generate an HTML section for top repositories with star counts."""
    rows = []
    for repo in repos:
        name = escape(repo.get('name', 'Unknown Repository'))
        description = escape(repo.get('description', 'No description available.'))
        stars = escape(str(repo.get('stargazers_count', 0)))
        language = escape(repo.get('language', 'Unknown'))

        rows.append(
            f"""
            <tr>
              <td><strong>{name}</strong></td>
              <td>{description}</td>
              <td>{stars}</td>
              <td>{language}</td>
            </tr>
            """
        )

    rows_html = ''.join(rows)
    return f"""
<section class=\"glass-card top-repos-card\">
  <h3>Top Repositories</h3>
  <div class=\"table-scroll\">
    <table class=\"top-repos-table\">
      <thead>
        <tr>
          <th>Repository</th>
          <th>Description</th>
          <th>Stars</th>
          <th>Language</th>
        </tr>
      </thead>
      <tbody>
        {rows_html}
      </tbody>
    </table>
  </div>
</section>
"""


if __name__ == '__main__':
    sample_repos = [
        {
            'name': 'repo-one',
            'description': 'A sample repository for analytics.',
            'stargazers_count': 1234,
            'language': 'Python',
        },
        {
            'name': 'repo-two',
            'description': 'Another repo to show top listings.',
            'stargazers_count': 987,
            'language': 'JavaScript',
        },
        {
            'name': 'repo-three',
            'description': 'A third repository example.',
            'stargazers_count': 560,
            'language': 'TypeScript',
        },
    ]

    print(render_top_repos_section(sample_repos))
