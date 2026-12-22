const React = require('react');

function MockNextLink({ href, children, ...props }) {
  const target = typeof href === 'string' ? href : href?.pathname || '/';
  return React.createElement('a', { href: target, ...props }, children);
}

module.exports = MockNextLink;
