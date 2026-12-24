import { useHomeFeedQuery } from '../../hooks/useMediaQueries';
import { MediaRail } from '../../shared/MediaRail/MediaRail';
import { Reveal } from '../../shared/Reveal/Reveal';
import { SectionHeader } from '../../shared/SectionHeader/SectionHeader';
import { HeroSkeleton, PosterGridSkeleton } from '../../shared/Skeleton/Skeleton';
import { BentoMoods } from './components/BentoMoods/BentoMoods';
import { CinematicHero } from './components/CinematicHero/CinematicHero';
import { MoodMatchmaker } from './components/MoodMatchmaker/MoodMatchmaker';
import { TopTenRail } from './components/TopTenRail/TopTenRail';
import styles from './Home.module.css';

export const Home = () => {
  const { data, isLoading } = useHomeFeedQuery();

  if (isLoading || !data) {
    return (
      <div className={styles.page}>
        <HeroSkeleton />
        <div className={`container ${styles.section}`}>
          <PosterGridSkeleton count={8} />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <CinematicHero items={data.heroItems} />

      <div className="container">
        {!data.isTmdbEnabled && (
          <div className={styles.notice}>
            <span>
              Running in <strong>Zero-Key Live Mode</strong> (Kitsu + Apple Top Movies + Studio
              Ghibli + TVMaze REST). Add a free TMDB key in <code>.env.local</code> anytime for 4K
              backdrops & streaming providers.
            </span>
            <span className={styles.noticeBadge}>100% Free Local Mode</span>
          </div>
        )}

        <Reveal className={styles.section}>
          <SectionHeader
            eyebrow="01 / Beat Decision Fatigue"
            title="10-Second Mood & Time Matchmaker"
            subtitle="Tell ExploreFlix how much time you have and the mood you want — get 3 tailored picks across films, series, and anime."
          />
          <MoodMatchmaker pool={data.allPool} />
        </Reveal>

        <Reveal className={styles.section}>
          <SectionHeader
            eyebrow="02 / Global Ranking"
            title="Top 10 Across Cinema, TV & Anime"
            subtitle="Hover any card for 3D tilt, quick save to boards, or side-by-side comparison."
            actionLabel="Explore All Films"
            actionTo="/movies"
          />
          <TopTenRail items={data.topTen} />
        </Reveal>

        <Reveal className={styles.section}>
          <SectionHeader
            eyebrow="03 / Curated Directions"
            title="Editorial Moods & Creator Workspace"
          />
          <BentoMoods movies={data.movies} series={data.series} anime={data.airingAnime} />
        </Reveal>

        {data.movies.length > 0 && (
          <Reveal className={styles.section}>
            <SectionHeader
              eyebrow="04 / Feature Films"
              title="Acclaimed Cinema Spotlight"
              actionLabel="Browse Films"
              actionTo="/movies"
            />
            <MediaRail items={data.movies} />
          </Reveal>
        )}

        {data.airingAnime.length > 0 && (
          <Reveal className={styles.section}>
            <SectionHeader
              eyebrow="05 / Live Season Feed"
              title="Currently Airing Anime"
              actionLabel="Browse Anime"
              actionTo="/anime"
            />
            <MediaRail items={data.airingAnime} />
          </Reveal>
        )}

        {data.series.length > 0 && (
          <Reveal className={styles.section}>
            <SectionHeader
              eyebrow="06 / Prestige Television"
              title="Top-Rated TV Series"
              actionLabel="Browse Series"
              actionTo="/series"
            />
            <MediaRail items={data.series} />
          </Reveal>
        )}
      </div>
    </div>
  );
};
