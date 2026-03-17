// Web mock for react-native-maps
const React = require('react');
const { View } = require('react-native');

const MockView = ({ children, style, ...props }) =>
  React.createElement(View, { style: [{ backgroundColor: '#0d1f14', flex: 1 }, style] }, children);

MockView.displayName = 'MapView';

const Marker = ({ children }) => null;
const Polyline = () => null;
const Callout = ({ children }) => React.createElement(View, null, children);
const Circle = () => null;

module.exports = MockView;
module.exports.default = MockView;
module.exports.Marker = Marker;
module.exports.Polyline = Polyline;
module.exports.Callout = Callout;
module.exports.Circle = Circle;
module.exports.PROVIDER_GOOGLE = 'google';
module.exports.PROVIDER_DEFAULT = null;
module.exports.MapView = MockView;
