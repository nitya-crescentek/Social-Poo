import { useState } from "react";
import { Platform, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TabBar, TabView, type TabBarProps } from "react-native-tab-view";

import { AccountTab } from "@/components/profile/account-tab";
import { MyFeedTab } from "@/components/profile/my-feed-tab";
import { ProfileHeader } from "@/components/profile/profile-header";
import { BottomTabInset, Colors, FontFamily, Spacing } from "@/constants/theme";
import { useSession } from "@/hooks/use-session";

type ProfileTab = { key: "feed" | "account"; title: string };

const TABS: ProfileTab[] = [
  { key: "feed", title: "My feed" },
  { key: "account", title: "Account" },
];

// The logged-in user's profile: their name and bio, then two tabs.
export default function ProfileScreen() {
  const { session } = useSession();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [tabIndex, setTabIndex] = useState(0);

  if (!session) return null;
  const { user } = session;

  // On web the tab bar floats over the top of the screen instead of sitting at the bottom.
  const paddingTop =
    Platform.OS === "web" ? Spacing.six + Spacing.four : insets.top + Spacing.four;
  // Room for the bottom tab bar, so the end of each list isn't hidden behind it.
  const bottomInset = insets.bottom + BottomTabInset + Spacing.four;

  return (
    <View style={[styles.screen, { paddingTop }]}>
      <View style={styles.column}>
        <ProfileHeader user={user} />
      </View>

      <TabView
        navigationState={{ index: tabIndex, routes: TABS }}
        onIndexChange={setTabIndex}
        initialLayout={{ width }}
        renderTabBar={renderTabBar}
        commonOptions={{ labelStyle: styles.tabLabel }}
        renderScene={({ route }) =>
          route.key === "feed" ? (
            <MyFeedTab user={user} bottomInset={bottomInset} />
          ) : (
            <AccountTab bottomInset={bottomInset} />
          )
        }
      />
    </View>
  );
}

function renderTabBar(props: TabBarProps<ProfileTab>) {
  return (
    <View style={styles.tabBarRule}>
      <TabBar
        {...props}
        activeColor={Colors.text}
        inactiveColor={Colors.textSecondary}
        pressColor={Colors.backgroundSelected}
        style={styles.tabBar}
        indicatorStyle={styles.tabIndicator}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  column: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    paddingHorizontal: Spacing.four,
  },
  tabBarRule: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.backgroundSelected,
  },
  tabBar: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    backgroundColor: Colors.background,
    elevation: 0,
    shadowOpacity: 0,
  },
  tabIndicator: {
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.accent,
  },
  tabLabel: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    textTransform: "none",
  },
});
