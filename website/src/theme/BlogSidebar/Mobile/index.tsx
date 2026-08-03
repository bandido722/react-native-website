/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import Link from '@docusaurus/Link';
import {NavbarSecondaryMenuFiller} from '@docusaurus/theme-common';
import styles from './styles.module.css';
import {groupItemsByYear} from '@site/src/utils/blogSidebar';
import type {Props} from '@theme/BlogSidebar/Mobile';

function BlogSidebarMobileSecondaryMenu({sidebar}: Props) {
  return (
    <ul className="menu__list blog-menu__list">
      {groupItemsByYear(sidebar.items).map(({item, year}) => (
        <React.Fragment key={item.permalink}>
          {year && <h5 className={styles.sidebarItemTitle}>{year}</h5>}
          <li className="menu__list-item">
            <Link
              isNavLink
              to={item.permalink}
              className="menu__link"
              activeClassName="menu__link--active">
              {item.title}
            </Link>
          </li>
        </React.Fragment>
      ))}
    </ul>
  );
}
export default function BlogSidebarMobile(props) {
  return (
    <NavbarSecondaryMenuFiller
      component={BlogSidebarMobileSecondaryMenu}
      props={props}
    />
  );
}
