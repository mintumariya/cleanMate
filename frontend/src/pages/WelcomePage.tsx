import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as Icons from 'lucide-react';

export default function WelcomePage() {
  interface Feature {
    title: string;
    description: string;
    iconName: keyof typeof Icons;
  }

  interface WelcomeContent {
    title: string;
    subtitle: string;
    features: Feature[];
  }

  const [content, setContent] = useState<WelcomeContent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/welcome');
        if (response.ok) {
          const data = await response.json();
          setContent(data);
        }
      } catch (error) {
        console.error('Failed to fetch welcome content:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, []);

  if (loading) {
    return (
      <div className="welcome-container animate-fade-in">
        <div style={{ textAlign: 'center', marginTop: '20vh' }}>Loading...</div>
      </div>
    );
  }

  // Fallback if data is missing
  const displayContent: WelcomeContent = content || {
    title: 'Welcome to CleanMate',
    subtitle: 'The ultimate cleaning solution',
    features: []
  };

  return (
    <div className="welcome-container animate-fade-in">
      <div className="hero-section">
        <h1 className="hero-title text-gradient">{displayContent.title}</h1>
        <p className="hero-subtitle">{displayContent.subtitle}</p>

        <div className="hero-buttons">
          <Link to="/register" className="btn btn-primary btn-lg">
            Register <Icons.ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn btn-outline btn-lg">
            Login
          </Link>
        </div>
      </div>

      <div className="features-section container">
        {displayContent.features && displayContent.features.map((feature: Feature, index: number) => {
          const IconComponent = (Icons[feature.iconName] as React.ElementType) || Icons.HelpCircle;
          return (
            <div key={index} className="feature-card glass-card">
              <div className="feature-icon"><IconComponent size={28} /></div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          );
        })}
      </div>

      <style>{`
        .welcome-container {
          min-height: calc(100vh - var(--nav-height));
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
          background: radial-gradient(circle at top right, var(--primary-light), transparent 40%),
                      radial-gradient(circle at bottom left, var(--secondary-light), transparent 40%);
        }

        .hero-section {
          text-align: center;
          max-width: 800px;
          margin-bottom: 80px;
        }

        .hero-title {
          font-size: 4rem;
          margin-bottom: 16px;
          letter-spacing: -1px;
        }

        .hero-subtitle {
          font-size: 1.5rem;
          color: var(--text-secondary);
          margin-bottom: 40px;
        }

        .hero-buttons {
          display: flex;
          gap: 16px;
          justify-content: center;
        }

        .btn-lg {
          padding: 14px 32px;
          font-size: 1.1rem;
          border-radius: var(--radius-lg);
        }

        .features-section {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 24px;
          width: 100%;
        }

        .feature-card {
          padding: 32px 24px;
          text-align: center;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .feature-card:hover {
          transform: translateY(-8px);
          box-shadow: var(--shadow-xl);
        }

        .feature-icon {
          width: 64px;
          height: 64px;
          margin: 0 auto 20px;
          background: var(--primary-light);
          color: var(--primary);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .feature-card h3 {
          margin-bottom: 12px;
          font-size: 1.25rem;
        }

        .feature-card p {
          color: var(--text-secondary);
          font-size: 0.95rem;
        }

        @media (max-width: 768px) {
          .hero-title {
            font-size: 2.5rem;
          }
          .features-section {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
