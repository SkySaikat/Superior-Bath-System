import Image from 'next/image';
import Link from 'next/link';
import { readData } from '@/lib/content';

type Pair = { id: number; title: string; before: string; after: string };
const local = (u: string) => u.replace(/^https?:\/\/[^/]+/, '');

export default function BeforeAfter({ limit = 3 }: { limit?: number }) {
  const pairs = readData<Pair[]>('before-after').slice(0, limit);
  return (
    <section className="hm-section">
      <div className="container">
        <div className="hm-head">
          <p className="hm-eyebrow">Before and after</p>
          <h2>See the difference a remodel makes</h2>
          <p className="hm-lead">Real Central Indiana bathrooms, before on the left and after on the right.</p>
        </div>
        <div className="hm-ba-grid">
          {pairs.map((p, i) => (
            <figure key={p.id} className="hm-ba">
              <div className="hm-ba-pair">
                <div className="hm-ba-img">
                  <Image src={local(p.before)} alt={`Bathroom before remodel, project ${i + 1}`} fill sizes="(min-width: 960px) 190px, 45vw" quality={70} />
                  <span>Before</span>
                </div>
                <div className="hm-ba-img">
                  <Image src={local(p.after)} alt={`Bathroom after remodel, project ${i + 1}`} fill sizes="(min-width: 960px) 190px, 45vw" quality={70} />
                  <span>After</span>
                </div>
              </div>
            </figure>
          ))}
        </div>
        <p className="center hm-more"><Link href="/gallery/" className="btn btn-outline">See the full gallery</Link></p>
      </div>
    </section>
  );
}
