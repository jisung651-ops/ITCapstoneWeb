import Link from 'next/link';
import type { Guide } from '@/lib/guides';

interface CategoryGroup {
  label: string;
  categories: Guide['category'][];
}

const GROUPS: CategoryGroup[] = [
  { label: '기본 정보', categories: ['건강', '영양'] },
  { label: '생활 케어', categories: ['미용', '용품', '훈련'] },
];

interface InfoCategoryHubProps {
  emoji: string;
  title: string;
  description: string;
  guides: Guide[];
  breeds: {
    href: string;
    emoji: string;
    title: string;
    description: string;
  };
  community: {
    href: string;
    emoji: string;
    title: string;
    description: string;
  };
}

export function InfoCategoryHub({ emoji, title, description, guides, breeds, community }: InfoCategoryHubProps) {
  const groups = GROUPS.map((group) => ({
    ...group,
    categories: group.categories.filter((category) => guides.some((g) => g.category === category)),
  })).filter((group) => group.categories.length > 0);

  const allCategories = groups.flatMap((g) => g.categories);

  return (
    <div className="space-y-10">
      <header className="animate-fade-up">
        <h1 className="font-hand text-4xl sm:text-5xl font-bold text-[#38281F]">
          <span className="inline-block animate-float">{emoji}</span> {title}
        </h1>
        <p className="text-sm text-[#7D6B5E] mt-1">{description}</p>
      </header>

      <Link
        href={breeds.href}
        className="hover-lift flex items-center gap-4 p-5 rounded-3xl bg-[#FFF1EA] border border-[#F2C9AF]"
      >
        <span className="emoji-react text-4xl">{breeds.emoji}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-extrabold text-[#38281F]">{breeds.title}</p>
          <p className="text-xs text-[#7D6B5E]">{breeds.description}</p>
        </div>
        <span className="text-sm font-bold text-[#C4552E] whitespace-nowrap">가기 →</span>
      </Link>

      {allCategories.length > 1 && (
        <nav aria-label="카테고리 바로가기" className="stagger flex flex-wrap gap-2">
          {allCategories.map((category) => (
            <a
              key={category}
              href={`#category-${category}`}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white border border-[#EBDCCF] text-[#7D6B5E] hover:border-[#E8C7AE] hover:text-[#38281F] hover:-translate-y-0.5 transition-all"
            >
              {category}
            </a>
          ))}
        </nav>
      )}

      {groups.map((group) => (
        <section key={group.label} aria-labelledby={`group-${group.label}`} className="space-y-6">
          <h2 id={`group-${group.label}`} className="text-xs font-bold tracking-wide text-[#A69385] uppercase">
            {group.label}
          </h2>
          <div className="space-y-6">
            {group.categories.map((category) => {
              const items = guides.filter((g) => g.category === category);
              return (
                <div key={category} id={`category-${category}`} className="scroll-mt-20">
                  <h3 className="font-hand text-2xl font-bold text-[#8C532E] mb-3">{category}</h3>
                  <div className="stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {items.map((g) => (
                      <Link
                        key={g.slug}
                        href={`/guides/${g.slug}`}
                        className="hover-lift p-5 rounded-2xl bg-white border border-[#EBDCCF] hover:border-[#E8C7AE]"
                      >
                        <p className="emoji-react text-4xl mb-2 inline-block">{g.emoji}</p>
                        <p className="text-sm font-bold text-[#38281F] mb-1">{g.title}</p>
                        <p className="text-xs text-[#7D6B5E] leading-relaxed">{g.summary}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <Link
        href={community.href}
        className="hover-lift flex items-center gap-4 p-5 rounded-3xl bg-[#FFF8E6] border border-[#F6E0A8]"
      >
        <span className="emoji-react text-4xl">{community.emoji}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-extrabold text-[#38281F]">{community.title}</p>
          <p className="text-xs text-[#7D6B5E]">{community.description}</p>
        </div>
        <span className="text-sm font-bold text-[#B8860B] whitespace-nowrap">가기 →</span>
      </Link>
    </div>
  );
}
