import React, { useState } from 'react';
import useRevealOnView from '../hooks/useRevealOnView';
import HardwareCarousel from './HardwareCarousel';
import CaseStudyModal from './CaseStudyModal';
import caseStudies from '../data/caseStudies.json';

/**
 * Wraps every occurrence of a highlight phrase in a <mark> element.
 */
function applyHighlights(text, highlights = []) {
  if (!highlights.length) return text;
  const sorted = [...highlights].sort((a, b) => b.length - a.length);
  const pattern = sorted.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const regex = new RegExp(`(${pattern})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, i) =>
    highlights.some((h) => h.toLowerCase() === part.toLowerCase())
      ? <mark key={i} className="story-highlight">{part}</mark>
      : part
  );
}

/**
 * Renders a single device video/poster frame (portrait phone or landscape web).
 */
function ProjectVideoFrame({
  number,
  title,
  videoSrc,
  posterSrc,
  backgroundSrc,
  orientation = 'portrait',
  isVisible,
  compact = false,
  caption,
}) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const isLandscape = orientation === 'landscape';
  const frameClass = [
    'project-spread__frame',
    isLandscape ? 'project-spread__frame--landscape' : '',
    compact ? 'project-spread__frame--compact' : '',
  ].filter(Boolean).join(' ');

  const resolvedVideoSrc = videoSrc ? encodeURI(videoSrc) : '';

  const frame = (
    <div className={frameClass}>
      {videoSrc && (
        <div className={`project-spread__poster-tile ${videoReady ? 'is-hidden' : ''}`} aria-hidden="true">
          {posterSrc ? (
            <img src={posterSrc} alt="" loading="lazy" decoding="async" />
          ) : (
            <div className="project-spread__poster-placeholder">
              <span>Project {number}</span>
              <strong>{caption || title}</strong>
              <small>Video demonstration</small>
            </div>
          )}
        </div>
      )}

      {videoSrc && !videoFailed && isVisible ? (
        <>
          <video
            className={`project-spread__video ${videoReady ? 'is-ready' : ''}`}
            autoPlay loop muted playsInline
            preload="metadata"
            onLoadedData={() => setVideoReady(true)}
            onCanPlay={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
            poster={posterSrc || undefined}
          >
            <source src={resolvedVideoSrc} type="video/mp4" />
          </video>
          <div className={`project-spread__video-loading ${videoReady ? 'is-hidden' : ''}`} aria-live="polite">
            <span className="project-spread__loading-dot" aria-hidden="true" />
            <span>Loading preview</span>
          </div>
        </>
      ) : !videoSrc && backgroundSrc ? (
        <img
          className="project-spread__poster"
          src={backgroundSrc}
          alt=""
          loading="lazy"
          decoding="async"
          aria-hidden="true"
        />
      ) : !videoSrc ? (
        <div className="project-spread__fallback" aria-hidden="true">
          <span>{title}</span>
          <small>Preview ready</small>
        </div>
      ) : null}
    </div>
  );

  if (!caption) return frame;

  return (
    <div className={`project-spread__device ${isLandscape ? 'project-spread__device--landscape' : 'project-spread__device--portrait'}`}>
      <span className="project-spread__device-label">{caption}</span>
      {frame}
    </div>
  );
}

function ProjectSpread({ project, reverse = false }) {
  const [ref, isVisible] = useRevealOnView(0.22);
  const [isCaseStudyOpen, setIsCaseStudyOpen] = useState(false);

  const hasHardware = project.hardwarePhotos && project.hardwarePhotos.length > 0;
  const hasSecondaryVideo = Boolean(project.secondaryVideoSrc);
  const caseStudy = project.caseStudyKey ? caseStudies[project.caseStudyKey] : null;
  const posterSrc = project.posterSrc || project.backgroundSrc;

  const mediaClass = [
    'project-spread__media',
    hasHardware ? 'project-spread__media--dual' : '',
    hasSecondaryVideo ? 'project-spread__media--devices' : '',
  ].filter(Boolean).join(' ');

  return (
    <div
      ref={ref}
      className={`project-spread ${reverse ? 'project-spread--reverse' : ''} ${isVisible ? 'is-visible' : ''}`}
    >
      {/* ── Text content ── */}
      <div className="project-spread__content">
        <span className="project-spread__number">{project.number}</span>
        <h3 className="project-spread__title">{project.title}</h3>

        <p className="project-spread__story">
          {applyHighlights(project.story, project.highlights)}
        </p>

        <div className="project-spread__tech">
          <span className="project-spread__label">Technologies Used</span>
          <div className="project-spread__tags">
            {project.techs.map((tech) => (
              <span className="project-spread__tag" key={tech}>{tech}</span>
            ))}
          </div>
        </div>

        <div className="project-spread__actions">
          <a className="project-button" href={project.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          {caseStudy && (
            <button className="project-button project-button--ghost" type="button" onClick={() => setIsCaseStudyOpen(true)}>
              Case Study
            </button>
          )}
        </div>
      </div>

      {/* ── Media area ── */}
      <div className={mediaClass}>
        <ProjectVideoFrame
          number={project.number}
          title={project.title}
          videoSrc={project.videoSrc}
          posterSrc={posterSrc}
          backgroundSrc={project.backgroundSrc}
          orientation={project.orientation}
          isVisible={isVisible}
          caption={hasSecondaryVideo ? project.videoLabel : undefined}
        />

        {hasSecondaryVideo && (
          <ProjectVideoFrame
            number={project.number}
            title={project.title}
            videoSrc={project.secondaryVideoSrc}
            orientation={project.secondaryOrientation || 'portrait'}
            isVisible={isVisible}
            compact
            caption={project.secondaryVideoLabel}
          />
        )}

        {/* Hardware carousel — only for projects that have hardware photos */}
        {hasHardware && (
          <HardwareCarousel photos={project.hardwarePhotos} />
        )}
      </div>

      {isCaseStudyOpen && (
        <CaseStudyModal
          project={project}
          study={caseStudy}
          onClose={() => setIsCaseStudyOpen(false)}
        />
      )}
    </div>
  );
}

export default ProjectSpread;
