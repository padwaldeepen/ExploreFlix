import { Link } from 'react-router-dom';
import { MediaItem } from '../../../../types/media';
import styles from './BentoMoods.module.css';

interface BentoMoodsProps {
  movies: MediaItem[];
  series: MediaItem[];
  anime: MediaItem[];
}

export const BentoMoods = ({ movies, series, anime }: BentoMoodsProps) => {
  const tiles = [
    {
      span: styles.span7,
      tag: 'Curated Cinema',
      title: 'Visual Masterpieces & Sci-Fi Worlds',
      desc: 'Explore bold cinematography, extract 5-swatch color palettes, and build project moodboards.',
      to: '/movies?genre=Sci-Fi',
      img: movies[0]?.backdropUrl,
    },
    {
      span: styles.span5,
      tag: 'Live This Season',
      title: 'Airing Anime Spotlight',
      desc: 'Zero-key live Kitsu REST feed with 4K cover banners, YouTube trailers, and episodes.',
      to: '/anime',
      img: anime[0]?.backdropUrl,
    },
    {
      span: styles.span5,
      tag: 'Prestige Television',
      title: 'Binge-Worthy Series',
      desc: 'Episode guides, cast credits, and runtime breakdowns powered by TVMaze & TMDB.',
      to: '/series',
      img: series[0]?.backdropUrl,
    },
    {
      span: styles.span7,
      tag: 'Creator & Work Workspace',
      title: 'Boards, Ticket Stubs & Exports',
      desc: 'Organize watchlists and film-study references locally, then export clean Markdown, CSV, or JSON.',
      to: '/boards',
      img: movies[1]?.backdropUrl || anime[1]?.backdropUrl,
    },
  ];

  return (
    <div className={styles.bento}>
      {tiles.map((tile) => (
        <Link key={tile.title} to={tile.to} className={`${styles.tile} ${tile.span}`}>
          {tile.img && <img src={tile.img} alt="" className={styles.bgImg} loading="lazy" />}
          <div className={styles.scrim} aria-hidden="true" />
          <div className={styles.body}>
            <span className={styles.tag}>{tile.tag}</span>
            <h3 className={styles.title}>{tile.title}</h3>
            <p className={styles.desc}>{tile.desc}</p>
          </div>
        </Link>
      ))}
    </div>
  );
};
