--- 
title: project_container_protection_tag_rules
hide_title: false
hide_table_of_contents: false
keywords:
  - project_container_protection_tag_rules
  - packages
  - gitlab
  - infrastructure-as-code
  - configuration-as-data
  - cloud inventory
description: "Query, deploy and manage the project_container_protection_tag_rules resource in the gitlab packages service using SQL"
custom_edit_url: null
image: /img/stackql-gitlab-provider-featured-image.png
---

import CopyableCode from '@site/src/components/CopyableCode/CopyableCode';
import CodeBlock from '@theme/CodeBlock';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Gets or lists a <code>project_container_protection_tag_rules</code> resource.

## Overview
<table><tbody>
<tr><td><b>Name</b></td><td><CopyableCode code="project_container_protection_tag_rules" /></td></tr>
<tr><td><b>Type</b></td><td>Resource</td></tr>
<tr><td><b>Id</b></td><td><CopyableCode code="gitlab.packages.project_container_protection_tag_rules" /></td></tr>
</tbody></table>

## Fields

The following fields are returned by `SELECT` queries:

<Tabs
    defaultValue="list"
    values={[
        { label: 'list', value: 'list' }
    ]}
>
<TabItem value="list">

GraphQL response envelope

<table>
<thead>
    <tr>
    <th>Name</th>
    <th>Datatype</th>
    <th>Description</th>
    </tr>
</thead>
<tbody>
<tr>
    <td><CopyableCode code="id" /></td>
    <td><code>string</code></td>
    <td>ID of the container repository tag protection rule.</td>
</tr>
<tr>
    <td><CopyableCode code="immutable" /></td>
    <td><code>boolean</code></td>
    <td>Returns true when tag rule is for tag immutability. Otherwise, false.</td>
</tr>
<tr>
    <td><CopyableCode code="minimum_access_level_for_delete" /></td>
    <td><code>string</code></td>
    <td>Minimum GitLab access level required to delete container image tags from the container repository. Valid values include `MAINTAINER`, `OWNER`, or `ADMIN`. If the value is `nil`, no access level can delete tags.  (MAINTAINER, OWNER, ADMIN)</td>
</tr>
<tr>
    <td><CopyableCode code="minimum_access_level_for_push" /></td>
    <td><code>string</code></td>
    <td>Minimum GitLab access level required to push container image tags to the container repository. Valid values include `MAINTAINER`, `OWNER`, or `ADMIN`. If the value is `nil`, no access level can push tags.  (MAINTAINER, OWNER, ADMIN)</td>
</tr>
<tr>
    <td><CopyableCode code="tag_name_pattern" /></td>
    <td><code>string</code></td>
    <td>The pattern that matches container image tags to protect. For example, `v1.*`. Wildcard character `*` allowed.</td>
</tr>
</tbody>
</table>
</TabItem>
</Tabs>

## Methods

The following methods are available for this resource:

<table>
<thead>
    <tr>
    <th>Name</th>
    <th>Accessible by</th>
    <th>Required Params</th>
    <th>Optional Params</th>
    <th>Description</th>
    </tr>
</thead>
<tbody>
<tr>
    <td><a href="#list"><CopyableCode code="list" /></a></td>
    <td><CopyableCode code="select" /></td>
    <td><a href="#parameter-full_path"><code>full_path</code></a>, <a href="#parameter-host"><code>host</code></a></td>
    <td></td>
    <td>Container repository tag protection rules for the project. Generated from the GitLab GraphQL schema field Project.containerProtectionTagRules (connection of ContainerProtectionTagRule nodes).</td>
</tr>
</tbody>
</table>

## Parameters

Parameters can be passed in the `WHERE` clause of a query. Check the [Methods](#methods) section to see which parameters are required or optional for each operation.

<table>
<thead>
    <tr>
    <th>Name</th>
    <th>Datatype</th>
    <th>Description</th>
    </tr>
</thead>
<tbody>
<tr id="parameter-full_path">
    <td><CopyableCode code="full_path" /></td>
    <td><code>string</code></td>
    <td>Full path of the project, for example gitlab-org/gitlab</td>
</tr>
<tr id="parameter-host">
    <td><CopyableCode code="host" /></td>
    <td><code>string</code></td>
    <td>GitLab host, with an optional port (default gitlab.com). Resolved from the GITLAB_HOST environment variable when it is set (x-stackQL-envVar), otherwise gitlab.com (the x-stackQL-envVarSelector default); a WHERE host value always takes precedence. Self-managed instances: the provider is generated from the gitlab.com schema, so older instances may reject fields they do not serve. (default: gitlab.com, x-stackQL-envVar: GITLAB_HOST, x-stackQL-envVarSelector: &#123;"default":"gitlab.com","values":&#123;"gitlab.com":"gitlab.com"&#125;&#125;)</td>
</tr>
</tbody>
</table>

## `SELECT` examples

<Tabs
    defaultValue="list"
    values={[
        { label: 'list', value: 'list' }
    ]}
>
<TabItem value="list">

Container repository tag protection rules for the project. Generated from the GitLab GraphQL schema field Project.containerProtectionTagRules (connection of ContainerProtectionTagRule nodes).

```sql
SELECT
id,
immutable,
minimum_access_level_for_delete,
minimum_access_level_for_push,
tag_name_pattern
FROM gitlab.packages.project_container_protection_tag_rules
WHERE full_path = '{{ full_path }}' -- required
AND host = '{{ host }}' -- optional (defaults to gitlab.com; or set GITLAB_HOST)
;
```
</TabItem>
</Tabs>
