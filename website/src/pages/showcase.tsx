/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, {useEffect, useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import type users from '../../showcase.json';
import IconExternalLink from '../theme/Icon/ExternalLink';
import ThemedImage from '@theme/ThemedImage';

const renderApp = (app, i) => <AppBox app={app} key={`app-${app.name}-${i}`} />;

function Section({
  children,
  background = 'light',
}: React.PropsWithChildren<{background?: 'light' | 'dark'}>) {
  return <section className={`Section ${background}`}>{children}</section>;
}

function ShowcaseSection({
  logo,
  apps,
  children,
}: React.PropsWithChildren<{
  logo: {alt: string; width: number; light: string; dark: string};
  apps: unknown[];
}>) {
  return (
    <div className="showcaseSection">
      <h2 className="withLogo">
        <ThemedImage
          alt={logo.alt}
          width={logo.width}
          sources={{
            light: useBaseUrl(logo.light),
            dark: useBaseUrl(logo.dark),
          }}
        />
      </h2>
      <p className="showcaseSectionDescription">{children}</p>
      <div className="logos">{apps.map(renderApp)}</div>
    </div>
  );
}

const AppBox = ({app}) => {
  const imgSource = useBaseUrl(
    app.icon.startsWith('http') ? app.icon : 'img/showcase/' + app.icon
  );

  return (
    <div className="showcase">
      <div className="iconBox">
        <img src={imgSource} alt={app.name} className="iconBackground" />
        <img src={imgSource} alt={app.name} className="icon" />
      </div>
      <div className="showcaseContent">
        <div>
          <h3>{app.name}</h3>
          {renderLinks(app)}
        </div>
        {app.infoLink && (
          <a
            className="articleButton"
            href={app.infoLink}
            target="_blank"
            title={app.infoTitle}>
            Learn more{' '}
            <IconExternalLink width={12} height={12} style={{opacity: 0.5}} />
          </a>
        )}
      </div>
    </div>
  );
};

const renderLinks = app => {
  const links = [
    app.linkAppStore ? (
      <a key="ios" href={app.linkAppStore} target="_blank">
        iOS
      </a>
    ) : null,
    app.linkPlayStore ? (
      <a key="android" href={app.linkPlayStore} target="_blank">
        Android
      </a>
    ) : null,
    app.linkDesktop ? (
      <a key="desktop" href={app.linkDesktop} target="_blank">
        Desktop
      </a>
    ) : null,
    app.linkMetaQuest ? (
      <a key="quest" href={app.linkMetaQuest} target="_blank">
        Meta&nbsp;Quest
      </a>
    ) : null,
  ]
    .filter(Boolean)
    .flatMap((link, i) =>
      i === 0 ? [link] : [<span key={i}> • </span>, link]
    );

  if (links.length === 0) {
    return <p />;
  }

  return <p className="showcaseLinks">{links}</p>;
};

const randomizeApps = apps =>
  [...apps].filter(app => !app.group).sort(() => 0.5 - Math.random());

const Showcase = () => {
  const {siteConfig} = useDocusaurusContext();
  const {meta, microsoft, shopify, wix, amazon, others} = siteConfig
    .customFields.users as typeof users;
  const [pinnedRandomizedApps, setPinnedRandomizedApps] = useState([]);
  const [randomizedApps, setRandomizedApps] = useState([]);

  useEffect(() => {
    setRandomizedApps(randomizeApps(others.filter(app => !app.pinned)));
    setPinnedRandomizedApps(randomizeApps(others.filter(app => app.pinned)));
  }, []);

  return (
    <Layout
      title="Showcase"
      description="Thousands of apps are using React Native, check out these apps!">
      <Section background="dark">
        <div className="sectionContainer headerContainer">
          <h1>
            Who is using <span>React Native</span>?
          </h1>
          <p>
            Thousands of apps are using React Native, from established Fortune
            500 companies to hot new startups. If you are curious to see what
            can be accomplished with React Native, check out these apps!
          </p>
        </div>
      </Section>
      <Section>
        <ShowcaseSection
          apps={meta}
          logo={{
            alt: 'Meta logo',
            width: 140,
            light: '/img/meta_positive_primary.svg',
            dark: '/img/meta_negative_primary.svg',
          }}>
          React Native is shaping mobile, web, and desktop experiences within
          Meta’s product ecosystem, from Facebook Marketplace, Messenger
          Desktop, Ads Manager to the Meta Quest app and many more.
        </ShowcaseSection>
        <ShowcaseSection
          apps={microsoft}
          logo={{
            alt: 'Microsoft logo',
            width: 180,
            light: '/img/microsoft-logo-gray.png',
            dark: '/img/microsoft-logo-white.png',
          }}>
          Microsoft leverages the power of React Native to deliver excellent
          customer experiences in some of its most well known apps.
          <br />
          Microsoft doesn't stop at mobile platforms either -- Microsoft
          leverages React Native to target desktop too! Find out more in the{' '}
          <a
            href="https://microsoft.github.io/react-native-windows/resources-showcase"
            target="_blank">
            dedicated showcase
          </a>{' '}
          for React Native Windows and macOS.
        </ShowcaseSection>
        <ShowcaseSection
          apps={amazon}
          logo={{
            alt: 'Amazon logo',
            width: 140,
            light: '/img/amazon_logo_lightbg.png',
            dark: '/img/amazon_logo_darkbg.png',
          }}>
          Amazon has used React Native to rapidly deliver new customer-facing
          features in some of its most popular mobile applications as early as
          2016. Amazon also uses React Native to support customer-favorite
          devices such as the Kindle E-readers.
        </ShowcaseSection>
        <ShowcaseSection
          apps={shopify}
          logo={{
            alt: 'Shopify logo',
            width: 160,
            light: '/img/shopify_logo_whitebg.svg',
            dark: '/img/shopify_logo_darkbg.svg',
          }}>
          All new mobile apps at Shopify are React Native and we are actively
          migrating our flagship merchant admin app Shopify Mobile to React
          Native as well. You can read more about React Native development at
          Shopify on our{' '}
          <a href="https://shopify.engineering/topics/mobile" target="_blank">
            blog
          </a>
          .
        </ShowcaseSection>
        <ShowcaseSection
          apps={wix}
          logo={{
            alt: 'Wix logo',
            width: 80,
            light: '/img/showcase/wix_logo_lightbg.svg',
            dark: '/img/showcase/wix_logo_darkbg.svg',
          }}>
          With one of the largest React Native code bases in the world, Wix has
          a long history with the development community and maintains a variety
          of open source projects. Wix is an early adopter of React Native and
          uses it for its entire suite of applications.
        </ShowcaseSection>
        <div className="showcaseSection showcaseCustomers">
          <h2>Users Showcase</h2>
          <div className="logos">
            {pinnedRandomizedApps.map(renderApp)}
            {randomizedApps.map(renderApp)}
          </div>
        </div>
      </Section>
      <Section background="dark">
        <div className="sectionContainer footerContainer">
          <a
            className="formButton"
            href="https://forms.gle/BdNf3v5hemV9D5c86"
            target="_blank">
            Apply to the Showcase by filling out this form
          </a>
          <p>
            For a curated list of open source React Native apps, check out{' '}
            <a
              key="demo-apps"
              href="https://github.com/ReactNativeNews/React-Native-Apps">
              this list
            </a>{' '}
            maintained by <a href="https://infinite.red">Infinite Red</a>.
          </p>
        </div>
      </Section>
    </Layout>
  );
};

export default Showcase;
