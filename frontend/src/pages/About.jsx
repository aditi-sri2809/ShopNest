import React from 'react';
import { Link } from 'react-router-dom';

const About = () => {
  const containerStyle = {
    maxWidth: '1100px',
    margin: '40px auto',
    padding: '40px 20px',
    color: '#ffffff',
    textAlign: 'center'
  };

  const cardStyle = {
    background: '#18181b',
    padding: '30px 20px',
    borderRadius: '16px',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
  };

  const headingStyle = {
    color: '#f97316',
    fontSize: '1.5rem',
    marginBottom: '15px'
  };

  const paragraphStyle = {
    color: '#a1a1aa',
    fontSize: '1.05rem',
    lineHeight: '1.8'
  };

  const features = [
    {
      icon: '🛍️',
      title: 'Wide Product Selection',
      description:
        'Explore electronics, fashion, accessories and everyday essentials.'
    },
    {
      icon: '🔒',
      title: 'Secure Shopping',
      description:
        'Shop with account authentication and integrated payment functionality.'
    },
    {
      icon: '📦',
      title: 'Easy Order Tracking',
      description:
        'Manage your purchases and track your order status from your account.'
    },
    {
      icon: '💳',
      title: 'Convenient Checkout',
      description:
        'Enjoy a simple shopping journey with integrated online payments.'
    },
    {
      icon: '💰',
      title: 'Great Value',
      description:
        'Discover products across different categories and price ranges.'
    },
    {
      icon: '🤝',
      title: 'Customer First',
      description:
        'Our goal is to make online shopping simple, convenient and enjoyable.'
    }
  ];

  return (
    <div style={containerStyle}>

      {/* Hero Section */}
      <div style={{
        ...cardStyle,
        padding: '60px 25px',
        background:
          'linear-gradient(135deg, #18181b, #292018)',
        marginBottom: '40px'
      }}>
        <h1 style={{
          fontSize: 'clamp(2rem, 5vw, 3.5rem)',
          marginBottom: '15px'
        }}>
          Welcome to
          <span style={{ color: '#f97316' }}>
            {' '}ShopNest
          </span>
        </h1>

        <p style={{
          ...paragraphStyle,
          maxWidth: '750px',
          margin: '0 auto'
        }}>
          Your destination for smarter shopping.
          Discover a variety of products, convenient
          checkout and a seamless online shopping
          experience — all in one place.
        </p>
      </div>

      {/* Our Story */}
      <section style={{ marginBottom: '40px' }}>
        <h2>Who We Are</h2>

        <p style={{
          ...paragraphStyle,
          maxWidth: '800px',
          margin: '20px auto'
        }}>
          ShopNest is a modern e-commerce platform
          designed to make online shopping simple
          and accessible. From electronics and fashion
          to lifestyle essentials, we bring a diverse
          range of products together in one convenient
          digital marketplace.
        </p>
      </section>

      {/* Mission and Vision */}
      <div style={{
        display: 'grid',
        gridTemplateColumns:
          'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '25px',
        marginBottom: '50px'
      }}>
        <div style={cardStyle}>
          <h3 style={headingStyle}>Our Mission</h3>

          <p style={paragraphStyle}>
            To simplify online shopping through
            intuitive technology, accessible products
            and a customer-focused experience.
          </p>
        </div>

        <div style={cardStyle}>
          <h3 style={headingStyle}>Our Vision</h3>

          <p style={paragraphStyle}>
            To build a trusted digital marketplace
            that connects customers with products
            they love and makes shopping effortless.
          </p>
        </div>
      </div>

      {/* Features */}
      <h2 style={{ marginBottom: '30px' }}>
        Why Choose ShopNest?
      </h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns:
          'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px',
        marginBottom: '50px'
      }}>
        {features.map((feature, index) => (
          <div key={index} style={cardStyle}>

            <div style={{
              fontSize: '2.5rem',
              marginBottom: '15px'
            }}>
              {feature.icon}
            </div>

            <h3 style={headingStyle}>
              {feature.title}
            </h3>

            <p style={paragraphStyle}>
              {feature.description}
            </p>

          </div>
        ))}
      </div>

      {/* Call to Action */}
      <div style={cardStyle}>
        <h2>Find Something You Love</h2>

        <p style={{
          ...paragraphStyle,
          margin: '15px 0 25px'
        }}>
          Explore our collection and discover your
          next favourite product.
        </p>

        <Link
          to="/shop"
          style={{
            display: 'inline-block',
            background: '#f97316',
            color: '#ffffff',
            padding: '14px 35px',
            borderRadius: '10px',
            fontSize: '1.1rem',
            fontWeight: 'bold',
            textDecoration: 'none'
          }}
        >
          Shop Now →
        </Link>
      </div>

    </div>
  );
};

export default About;