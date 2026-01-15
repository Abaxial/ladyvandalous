import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { api } from '@/lib/api';

interface AboutData {
  content?: string;
}

function renderMarkdown(text: string) {
  const lines = text.split('\n');
  const elements: JSX.Element[] = [];
  let listItems: string[] = [];
  let inList = false;

  lines.forEach((line, index) => {
    if (line.startsWith('# ')) {
      if (inList) {
        elements.push(
          <ul key={`list-${index}`} className="list-disc pl-6 mb-4">
            {listItems.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        );
        listItems = [];
        inList = false;
      }
      elements.push(
        <h1 key={index} className="text-3xl font-bold mb-4 text-brand-text">
          {line.slice(2)}
        </h1>
      );
    } else if (line.startsWith('## ')) {
      if (inList) {
        elements.push(
          <ul key={`list-${index}`} className="list-disc pl-6 mb-4">
            {listItems.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        );
        listItems = [];
        inList = false;
      }
      elements.push(
        <h2 key={index} className="text-2xl font-bold mb-3 mt-6 text-brand-text">
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith('- ')) {
      inList = true;
      listItems.push(line.slice(2));
    } else if (line.trim() === '') {
      if (inList) {
        elements.push(
          <ul key={`list-${index}`} className="list-disc pl-6 mb-4">
            {listItems.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        );
        listItems = [];
        inList = false;
      }
    } else {
      if (inList) {
        elements.push(
          <ul key={`list-${index}`} className="list-disc pl-6 mb-4">
            {listItems.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        );
        listItems = [];
        inList = false;
      }
      elements.push(
        <p key={index} className="text-gray-600 mb-2 leading-relaxed">
          {line}
        </p>
      );
    }
  });

  if (inList) {
    elements.push(
      <ul key="final-list" className="list-disc pl-6 mb-4">
        {listItems.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    );
  }

  return elements;
}

export default async function AboutPage() {
  const aboutData: AboutData = (await api.getAboutPage().catch(() => null)) || {};
  const defaultContent = `# About Us

We are a whimsical shop filled with delightful treasures and hand-picked products that will make you smile.

## Our Mission

To bring joy to everyday shopping with products that spark happiness and creativity.

## Our Story

Founded with a simple belief: shopping should be fun! We've curated a collection of products that we genuinely love and think you'll love too.`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs items={[{ label: 'About Us' }]} />
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-brand-text mb-2">
          About Us
        </h1>
        <p className="text-brand-text-muted">
          Our story and mission
        </p>
      </div>
      <div className="prose prose-lg max-w-none">
        {renderMarkdown(aboutData?.content || defaultContent)}
      </div>
    </div>
  );
}
