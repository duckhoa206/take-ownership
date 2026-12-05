import { ArrowUpRight, Mail } from 'lucide-react';

const email = 'phamduckhoa307@gmail.com';
const githubProfile = 'https://github.com/duckhoa206';
const contactLinkClass = 'inline-flex min-h-10 items-center gap-2 rounded text-sm text-[#466570] underline-offset-4 hover:text-[#073B4C] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#073B4C]';

export default function StoreFooter() {
  return (
    <footer className="bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-6 pt-7 pb-20 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:pr-52 lg:pb-7">
        <div>
          <p className="text-base font-semibold text-[#073B4C]">Take Ownership</p>
          <p className="mt-1 text-sm text-[#466570]">
            Phát triển bởi <span className="font-semibold text-[#073B4C]">Phạm Đức Khoa</span>
          </p>
        </div>

        <ul className="flex flex-col gap-y-1 sm:flex-row sm:flex-wrap sm:gap-x-6">
          <li>
            <a href={`mailto:${email}`} className={contactLinkClass}>
              <Mail size={16} className="shrink-0" aria-hidden="true" />
              {email}
            </a>
          </li>
          <li>
            <a href={githubProfile} target="_blank" rel="noopener noreferrer" className={contactLinkClass}>
              GitHub · duckhoa206
              <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
