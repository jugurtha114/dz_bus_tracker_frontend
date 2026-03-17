// Web mock for @shopify/flash-list — uses FlatList on web
const React = require('react');
const { FlatList, View } = require('react-native');

const FlashList = React.forwardRef(({ estimatedItemSize, ...props }, ref) => {
  return React.createElement(FlatList, { ref, ...props });
});
FlashList.displayName = 'FlashList';

module.exports = { FlashList };
module.exports.FlashList = FlashList;
module.exports.default = FlashList;
