package com.wilywilds.game;

import androidx.annotation.NonNull;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

/**
 * Google AdMob for src/game/ads.ts. It uses play-services-ads, because children play too and Google Play only accepts
 * ad libraries from its Families list. Every request is marked as for a child, whoever plays.
 */
@CapacitorPlugin(name = "Ads")
public class AdsPlugin extends Plugin {

    private boolean started = false;
    private InterstitialAd between;
    private RewardedAd help;

    /** kind: "break" or "help". Resolves once the ad is ready to be shown. */
    @PluginMethod
    public void load(PluginCall call) {
        String adId = call.getString("adId");
        if (adId == null) {
            call.reject("adId is missing");
            return;
        }
        getActivity().runOnUiThread(() -> start(call, () -> request(call, adId)));
    }

    /** Children can't give consent, so no form is ever shown. Where Google would need one, there are no ads. */
    private void start(PluginCall call, Runnable next) {
        if (started) {
            next.run();
            return;
        }
        ConsentInformation consent = UserMessagingPlatform.getConsentInformation(getContext());
        ConsentRequestParameters child = new ConsentRequestParameters.Builder().setTagForUnderAgeOfConsent(true).build();
        consent.requestConsentInfoUpdate(
            getActivity(),
            child,
            () -> {
                if (!consent.canRequestAds()) {
                    call.reject("No ads without consent");
                    return;
                }
                // Before anything else, so that no request can go out without it.
                MobileAds.setRequestConfiguration(
                    new RequestConfiguration.Builder()
                        .setTagForChildDirectedTreatment(RequestConfiguration.TAG_FOR_CHILD_DIRECTED_TREATMENT_TRUE)
                        .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G)
                        .build()
                );
                MobileAds.initialize(getContext(), (status) -> getActivity().runOnUiThread(() -> {
                    started = true;
                    next.run();
                }));
            },
            (error) -> call.reject(error.getMessage())
        );
    }

    private void request(PluginCall call, String adId) {
        AdRequest request = new AdRequest.Builder().build();
        if ("break".equals(call.getString("kind"))) {
            InterstitialAd.load(getContext(), adId, request, new InterstitialAdLoadCallback() {
                @Override
                public void onAdLoaded(@NonNull InterstitialAd ad) {
                    between = ad;
                    call.resolve();
                }

                @Override
                public void onAdFailedToLoad(@NonNull LoadAdError error) {
                    call.reject(error.getMessage());
                }
            });
        } else {
            RewardedAd.load(getContext(), adId, request, new RewardedAdLoadCallback() {
                @Override
                public void onAdLoaded(@NonNull RewardedAd ad) {
                    help = ad;
                    call.resolve();
                }

                @Override
                public void onAdFailedToLoad(@NonNull LoadAdError error) {
                    call.reject(error.getMessage());
                }
            });
        }
    }

    /** Resolves when the ad is gone. watched: true if it was watched long enough for the help. */
    @PluginMethod
    public void show(PluginCall call) {
        boolean isBreak = "break".equals(call.getString("kind"));
        getActivity().runOnUiThread(() -> {
            if (isBreak ? between == null : help == null) {
                call.reject("No ad is ready");
                return;
            }
            MobileAds.setAppMuted(call.getBoolean("muted", false));
            boolean[] watched = { false };
            FullScreenContentCallback gone = new FullScreenContentCallback() {
                @Override
                public void onAdDismissedFullScreenContent() {
                    call.resolve(new JSObject().put("watched", watched[0]));
                }

                @Override
                public void onAdFailedToShowFullScreenContent(@NonNull AdError error) {
                    call.reject(error.getMessage());
                }
            };
            if (isBreak) {
                InterstitialAd ad = between;
                between = null;
                ad.setFullScreenContentCallback(gone);
                ad.setImmersiveMode(true);
                ad.show(getActivity());
            } else {
                RewardedAd ad = help;
                help = null;
                ad.setFullScreenContentCallback(gone);
                ad.setImmersiveMode(true);
                ad.show(getActivity(), (reward) -> watched[0] = true);
            }
        });
    }
}
