import { useState, useEffect } from 'react';
import { useLanguage } from '../../../context/LanguageContext';
import SectionHeading from '../../../components/common/SectionHeading';
import api from '../../../services/api';
import AddReviewModal from '../../testimonials/components/AddReviewModal';

export default function Testimonials({ testimonials = [] }) {
  const { language, t } = useLanguage();
  const [showAddModal, setShowAddModal] = useState(false);
  const [liveReviews, setLiveReviews] = useState([]);

  useEffect(() => {
    let isMounted = true;
    api
      .get('/public/reviews')
      .then((res) => {
        if (isMounted && res?.data?.success && Array.isArray(res.data.data)) {
          setLiveReviews(res.data.data);
        }
      })
      .catch(() => {
        // Keep empty if API fails; no hardcoded/localStorage fallback
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const displayReviews = liveReviews.length > 0 ? liveReviews : testimonials;

  const renderCard = (item, idxKey) => {
    const reviewData =
      item.key && t.home.testimonials[item.key]
        ? t.home.testimonials[item.key]
        : {
            name: item.customerDisplayName || item.name || (language === 'mr' ? 'समाधानी ग्राहक' : 'Valued Customer'),
            event: item.eventType || item.event || (language === 'mr' ? 'केटरिंग सेवा' : 'Catering Event'),
            text:
              (language === 'mr'
                ? item.reviewText?.mr || item.reviewText?.original
                : item.reviewText?.en || item.reviewText?.original) ||
              item.text ||
              item.feedback ||
              '',
          };

    const rating = item.rating || 5;

    return (
      <div key={idxKey} className="ac-review-carousel-item flex-shrink-0">
        <div className="ac-testimonial-card h-100 p-4 rounded-4 border bg-white shadow-sm d-flex flex-column justify-content-between">
          <div>
            {/* Star Rating */}
            <div className="d-flex align-items-center gap-1 mb-3 text-warning">
              {[...Array(rating)].map((_, i) => (
                <i key={i} className="bi bi-star-fill small" />
              ))}
            </div>

            {/* Feedback quote */}
            <p className="ac-testimonial-quote text-muted mb-4 fst-italic">
              "{reviewData.text}"
            </p>
          </div>

          {/* Customer author */}
          <div className="d-flex align-items-center gap-3 pt-3 border-top border-light-subtle">
            <div className="ac-testimonial-avatar rounded-circle bg-light-maroon text-maroon d-flex align-items-center justify-content-center fw-bold">
              {reviewData.name.charAt(0)}
            </div>
            <div>
              <h4 className="h6 fw-bold text-dark mb-0">{reviewData.name}</h4>
              <small className="text-muted extra-small">{reviewData.event}</small>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="ac-testimonials py-5 bg-white" aria-label="Customer Testimonials">
      <style>{`
        .ac-review-marquee-wrapper {
          overflow: hidden;
          width: 100%;
          position: relative;
        }
        .ac-review-marquee-track {
          display: flex;
          gap: 1.5rem;
          width: max-content;
          animation: ac-review-scroll 35s linear infinite;
        }
        .ac-review-marquee-wrapper:hover .ac-review-marquee-track {
          animation-play-state: paused;
        }
        .ac-review-carousel-item {
          width: 340px;
        }
        @media (max-width: 576px) {
          .ac-review-carousel-item {
            width: 280px;
          }
        }
        @keyframes ac-review-scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>

      <div className="container-xl py-4">
        {/* Section Heading */}
        <SectionHeading
          tag={t.home.testimonials.tag}
          title={t.home.testimonials.title}
          description={t.home.testimonials.description}
        />

        <div className="text-center mb-4">
          <button
            type="button"
            className="btn text-white rounded-pill px-4 py-2 shadow-sm"
            style={{ backgroundColor: '#641e2b' }}
            onClick={() => setShowAddModal(true)}
          >
            <i className="bi bi-pencil-square me-2"></i>
            {language === 'mr' ? 'तुमचा अभिप्राय द्या' : 'Add Your Review'}
          </button>
        </div>

        {/* Horizontal Auto-Scrolling Carousel */}
        {displayReviews && displayReviews.length > 0 && (
          <div className="ac-review-marquee-wrapper py-2">
            {displayReviews.length === 1 ? (
              <div className="d-flex justify-content-center">
                {renderCard(displayReviews[0], displayReviews[0]._id || displayReviews[0].id || 'single')}
              </div>
            ) : (
              <div className="ac-review-marquee-track">
                {displayReviews.map((item, idx) =>
                  renderCard(item, `a-${item._id || item.id || item.key || idx}`)
                )}
                {displayReviews.map((item, idx) =>
                  renderCard(item, `b-${item._id || item.id || item.key || idx}`)
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <AddReviewModal
        show={showAddModal}
        onClose={() => setShowAddModal(false)}
        language={language}
      />
    </section>
  );
}
