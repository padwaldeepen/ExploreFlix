import { ArrowLeft, Bookmark, Check, ExternalLink, Play, Scale, Share2, Star } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAmbientColor } from '../../hooks/useAmbientColor';
import { useMediaDetailsQuery } from '../../hooks/useMediaQueries';
import { MediaRail } from '../../shared/MediaRail/MediaRail';
import { Reveal } from '../../shared/Reveal/Reveal';
import { SectionHeader } from '../../shared/SectionHeader/SectionHeader';
import { HeroSkeleton, PosterGridSkeleton } from '../../shared/Skeleton/Skeleton';
import { TrailerModal } from '../../shared/TrailerModal/TrailerModal';
import { useLibraryStore } from '../../store/useLibraryStore';
import { useToastStore } from '../../store/useToastStore';
import { MediaType } from '../../types/media';
import { formatMediaTypeLabel, formatRating, formatRuntime } from '../../utils/formatters';
import { CreatorToolkit } from './components/CreatorToolkit/CreatorToolkit';
import styles from './Details.module.css';

export const Details = () => {
  const { type, id } = useParams<{ type: MediaType; id: string }>();
  const [trailerOpen, setTrailerOpen] = useState(false);

  const { data: details, isLoading, isError } = useMediaDetailsQuery(type, id);
  const { palette } = useAmbientColor(details?.backdropUrl, details?.accentHex, details?.id);

  const watchlist = useLibraryStore((state) => state.boards.find((b) => b.id === 'watchlist'));
  const compareIds = useLibraryStore((state) => state.compareIds);
  const toggleItemInBoard = useLibraryStore((state) => state.toggleItemInBoard);
  const toggleCompare = useLibraryStore((state) => state.toggleCompare);
  const pushToast = useToastStore((state) => state.pushToast);

  if (isLoading) {
    return (
      <div className={styles.page}>
        <HeroSkeleton />
        <div className={`container ${styles.section}`}>
          <PosterGridSkeleton count={4} />
        </div>
      </div>
    );
  }

  if (isError || !details) {
    return (
      <div className={`container ${styles.section}`}>
        <SectionHeader
          eyebrow="Unavailable"
          title="Could not load this title"
          subtitle="The upstream REST endpoint did not return details for this ID."
          actionLabel="Back to Discover"
          actionTo="/"
        />
      </div>
    );
  }

  const isSaved = Boolean(watchlist?.itemIds.includes(details.id));
  const isComparing = compareIds.includes(details.id);

  const handleShare = (): void => {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => pushToast('Copied link to clipboard'));
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <img src={details.backdropUrl || details.posterUrl} alt="" className={styles.backdrop} />
        <div className={styles.scrim} aria-hidden="true" />

        <div className={`container ${styles.heroInner}`}>
          <Link to="/" className={styles.backLink}>
            <ArrowLeft size={14} />
            <span>Back to Discover</span>
          </Link>

          <div className={styles.layout}>
            <img src={details.posterUrl} alt={details.title} className={styles.poster} />

            <div>
              <div className={styles.metaRow}>
                <span className={styles.chip}>{formatMediaTypeLabel(details.mediaType)}</span>
                {details.rating !== null && (
                  <span className={`${styles.chip} ${styles.ratingChip}`}>
                    <Star size={12} fill="currentColor" />
                    {formatRating(details.rating)}
                  </span>
                )}
                {details.year && <span className={styles.chip}>{details.year}</span>}
                {details.runtimeMinutes && (
                  <span className={styles.chip}>{formatRuntime(details.runtimeMinutes)}</span>
                )}
                {details.studioOrDirector && (
                  <span className={styles.chip}>{details.studioOrDirector}</span>
                )}
              </div>

              <h1 className={styles.title}>{details.title}</h1>
              {details.tagline && <p className={styles.tagline}>&ldquo;{details.tagline}&rdquo;</p>}
              <p className={styles.overview}>{details.overview}</p>

              <div className={styles.actions}>
                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className={styles.primaryBtn}
                >
                  <Play size={16} fill="currentColor" />
                  <span>Watch Trailer</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const added = toggleItemInBoard('watchlist', details);
                    pushToast(added ? 'Saved to Watchlist' : 'Removed from Watchlist');
                  }}
                  className={styles.glassBtn}
                >
                  {isSaved ? <Check size={15} /> : <Bookmark size={15} />}
                  <span>{isSaved ? 'Saved' : 'Watchlist'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const res = toggleCompare(details);
                    pushToast(
                      res === 'full'
                        ? 'Compare tray holds up to 3 titles'
                        : res === 'added'
                          ? 'Added to Compare Tray'
                          : 'Removed from Compare Tray',
                    );
                  }}
                  className={styles.glassBtn}
                >
                  <Scale size={15} />
                  <span>{isComparing ? 'In Compare' : 'Compare'}</span>
                </button>
                <button type="button" onClick={handleShare} className={styles.glassBtn}>
                  <Share2 size={15} />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        {details.providers && details.providers.length > 0 && (
          <section className={styles.section}>
            <SectionHeader eyebrow="Where to Watch" title="Streaming & Free-First Availability" />
            <div className={styles.providers}>
              {details.providers.map((provider) => (
                <a
                  key={provider.id}
                  href={provider.linkUrl || '#'}
                  target={provider.linkUrl ? '_blank' : undefined}
                  rel={provider.linkUrl ? 'noopener noreferrer' : undefined}
                  className={`${styles.provider} ${provider.tier === 'free' ? styles.providerFree : ''}`}
                >
                  <span>{provider.name}</span>
                  <span className={styles.tierTag}>{provider.tier}</span>
                  {provider.linkUrl && <ExternalLink size={13} />}
                </a>
              ))}
            </div>
          </section>
        )}

        <Reveal className={styles.section}>
          <SectionHeader
            eyebrow="Creator & Work Toolkit"
            title="Color Palette, Archival Ticket & Research Notes"
            subtitle="Click any swatch to copy its hex code, log notes to your local diary, or export a vintage Cinema Ticket Stub PNG."
          />
          <CreatorToolkit details={details} palette={palette} />
        </Reveal>

        {details.cast && details.cast.length > 0 && (
          <section className={styles.section}>
            <SectionHeader eyebrow="Ensemble" title="Cast & Key Characters" />
            <div className={styles.castGrid}>
              {details.cast.map((member) => (
                <div key={member.id} className={styles.castCard}>
                  {member.avatarUrl && (
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      className={styles.castAvatar}
                      loading="lazy"
                    />
                  )}
                  <div className={styles.castMeta}>
                    <p className={styles.castName}>{member.name}</p>
                    <p className={styles.castRole}>{member.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {details.episodes && details.episodes.length > 0 && (
          <section className={styles.section}>
            <SectionHeader eyebrow="Episode Guide" title="Featured Episodes" />
            <div className={styles.episodeList}>
              {details.episodes.slice(0, 12).map((ep) => (
                <article key={ep.id} className={styles.episodeCard}>
                  <span className={styles.episodeCode}>
                    S{String(ep.season).padStart(2, '0')}E{String(ep.number).padStart(2, '0')}
                    {ep.airDate ? ` • ${ep.airDate}` : ''}
                  </span>
                  <h3 className={styles.episodeTitle}>{ep.title}</h3>
                  {ep.summary && <p className={styles.episodeSummary}>{ep.summary}</p>}
                </article>
              ))}
            </div>
          </section>
        )}

        {details.recommendations.length > 0 && (
          <section className={styles.section}>
            <SectionHeader eyebrow="Keep Exploring" title="Recommended Next" />
            <MediaRail items={details.recommendations} />
          </section>
        )}
      </div>

      <TrailerModal
        open={trailerOpen}
        onOpenChange={setTrailerOpen}
        title={details.title}
        youtubeId={details.trailerYoutubeId}
        videoUrl={details.trailerVideoUrl}
      />
    </div>
  );
};
