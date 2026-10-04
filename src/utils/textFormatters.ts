/**
 * Utility functions for cleaning and formatting AI text outputs,
 * converting raw LaTeX formulas and math syntax into clean, readable Vietnamese text.
 */

export function cleanLatexMath(content: string): string {
  if (!content) return "";
  let text = content;

  // 1. Remove LaTeX text wrappers: \text{...}, \mathrm{...}, \mathbf{...}, \textbf{...}, \textit{...}, etc.
  for (let i = 0; i < 5; i++) {
    text = text.replace(/\\(?:text|mathrm|mathbf|textbf|textit|emph|operatorname|boldsymbol|mathit|textsf|texttt)\s*\{([^{}]*)\}/g, '$1');
  }

  // 2. Fractions: \frac{a}{b} -> (a / b)
  text = text.replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($1 / $2)');

  // 3. Square roots / powers
  text = text.replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)');

  // 4. Modulo: \pmod{x} -> (mod x), \bmod x -> mod x
  text = text.replace(/\\pmod\s*\{([^{}]*)\}/g, '(mod $1)');
  text = text.replace(/\\bmod\b/g, 'mod');
  text = text.replace(/\\mod\b/g, 'mod');

  // 5. Common LaTeX math symbols & arrows
  text = text
    .replace(/\\times\b/g, '×')
    .replace(/\\cdot\b/g, '·')
    .replace(/\\div\b/g, '÷')
    .replace(/\\pm\b/g, '±')
    .replace(/\\approx\b/g, '≈')
    .replace(/\\neq\b/g, '≠')
    .replace(/\\le\b|\\leq\b/g, '≤')
    .replace(/\\ge\b|\\geq\b/g, '≥')
    .replace(/\\rightarrow\b|\\to\b/g, '→')
    .replace(/\\leftarrow\b/g, '←')
    .replace(/\\Rightarrow\b/g, '⇒')
    .replace(/\\Leftarrow\b/g, '⇐')
    .replace(/\\Leftrightarrow\b/g, '⇔')
    .replace(/\\infty\b/g, '∞')
    .replace(/\\sum\b/g, '∑')
    .replace(/\\prod\b/g, '∏')
    .replace(/\\alpha\b/g, 'α')
    .replace(/\\beta\b/g, 'β')
    .replace(/\\pi\b/g, 'π')
    .replace(/\\theta\b/g, 'θ')
    .replace(/\\Delta\b/g, 'Δ')
    .replace(/\\delta\b/g, 'δ');

  // 6. Parentheses and brackets formatting: \left( \right) etc.
  text = text
    .replace(/\\left\s*\(/g, '(')
    .replace(/\\right\s*\)/g, ')')
    .replace(/\\left\s*\[/g, '[')
    .replace(/\\right\s*\]/g, ']')
    .replace(/\\left\s*\{/g, '{')
    .replace(/\\right\s*\}/g, '}')
    .replace(/\\left\s*\|/g, '|')
    .replace(/\\right\s*\|/g, '|');

  // 7. Spacing: \quad, \qquad, \;, \,, \!
  text = text.replace(/\\quad\b|\\qquad\b|\\,|\\;|\\!/g, ' ');

  // 8. Escaped characters: \%, \_, \&, \{, \}
  text = text
    .replace(/\\%/g, '%')
    .replace(/\\_/g, '_')
    .replace(/\\&/g, '&')
    .replace(/\\\{/g, '{')
    .replace(/\\\}/g, '}');

  // 9. Block math $$...$$ wrapper removal
  text = text.replace(/\$\$\s*([\s\S]*?)\s*\$\$/g, (_match, inner) => {
    return `\n\n${inner.trim()}\n\n`;
  });

  // 10. Inline math $...$ wrapper removal (strip outer dollar signs if they wrap formulas / units)
  text = text.replace(/\$([^\$\n]+?)\$/g, '$1');

  // 11. Clean any trailing backslashes before known LaTeX identifiers
  text = text.replace(/\\(text|mathrm|mathbf|textbf|textit|frac|left|right|quad|qquad|times|cdot|div|approx|neq|pm|le|ge)\b/g, '');

  return text;
}
