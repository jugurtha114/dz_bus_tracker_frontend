// Web mock for @gorhom/bottom-sheet
const React = require('react');
const { View, Modal, TouchableOpacity, StyleSheet } = require('react-native');

const BottomSheet = React.forwardRef(({ children, snapPoints, index = 0, onChange, ...props }, ref) => {
  const [visible, setVisible] = React.useState(index >= 0);

  React.useImperativeHandle(ref, () => ({
    expand: () => setVisible(true),
    collapse: () => setVisible(false),
    close: () => { setVisible(false); onChange && onChange(-1); },
    snapToIndex: (i) => { setVisible(i >= 0); onChange && onChange(i); },
    snapToPosition: () => {},
    forceClose: () => setVisible(false),
  }));

  if (!visible) return null;
  return React.createElement(
    View,
    { style: [styles.container, props.backgroundStyle] },
    children
  );
});

BottomSheet.displayName = 'BottomSheet';

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    minHeight: 200,
    backgroundColor: '#0A161E',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
    zIndex: 1000,
  },
});

const BottomSheetScrollView = ({ children, contentContainerStyle }) =>
  React.createElement(View, { style: contentContainerStyle }, children);

const BottomSheetBackdrop = () => null;
const BottomSheetModal = BottomSheet;
const BottomSheetFlatList = ({ data, renderItem, keyExtractor, ...props }) => {
  const { FlatList } = require('react-native');
  return React.createElement(FlatList, { data, renderItem, keyExtractor, ...props });
};

module.exports = BottomSheet;
module.exports.default = BottomSheet;
module.exports.BottomSheet = BottomSheet;
module.exports.BottomSheetScrollView = BottomSheetScrollView;
module.exports.BottomSheetBackdrop = BottomSheetBackdrop;
module.exports.BottomSheetModal = BottomSheetModal;
module.exports.BottomSheetFlatList = BottomSheetFlatList;
module.exports.BottomSheetModalProvider = ({ children }) => children;
module.exports.useBottomSheet = () => ({ expand: () => {}, close: () => {}, collapse: () => {} });
module.exports.useBottomSheetModal = () => ({ dismiss: () => {}, present: () => {} });
