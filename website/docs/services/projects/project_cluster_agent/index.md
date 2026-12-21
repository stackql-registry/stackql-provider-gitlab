--- 
title: project_cluster_agent
hide_title: false
hide_table_of_contents: false
keywords:
  - project_cluster_agent
  - projects
  - gitlab
  - infrastructure-as-code
  - configuration-as-data
  - cloud inventory
description: "Query, deploy and manage the project_cluster_agent resource in the gitlab projects service using SQL"
custom_edit_url: null
image: /img/stackql-gitlab-provider-featured-image.png
---

import CopyableCode from '@site/src/components/CopyableCode/CopyableCode';
import CodeBlock from '@theme/CodeBlock';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Gets or lists a <code>project_cluster_agent</code> resource.

## Overview
<table><tbody>
<tr><td><b>Name</b></td><td><CopyableCode code="project_cluster_agent" /></td></tr>
<tr><td><b>Type</b></td><td>Resource</td></tr>
<tr><td><b>Id</b></td><td><CopyableCode code="gitlab.projects.project_cluster_agent" /></td></tr>
</tbody></table>

## Fields

The following fields are returned by `SELECT` queries:

<Tabs
    defaultValue="get"
    values={[
        { label: 'get', value: 'get' }
    ]}
>
<TabItem value="get">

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
    <td>ID of the cluster agent.</td>
</tr>
<tr>
    <td><CopyableCode code="name" /></td>
    <td><code>string</code></td>
    <td>Name of the cluster agent.</td>
</tr>
<tr>
    <td><CopyableCode code="created_at" /></td>
    <td><code>string</code></td>
    <td>Timestamp the cluster agent was created.</td>
</tr>
<tr>
    <td><CopyableCode code="is_receptive" /></td>
    <td><code>boolean</code></td>
    <td>Whether the cluster agent is receptive or not.</td>
</tr>
<tr>
    <td><CopyableCode code="project" /></td>
    <td><code>object</code></td>
    <td>Project identity (id, full_path, name)</td>
</tr>
<tr>
    <td><CopyableCode code="updated_at" /></td>
    <td><code>string</code></td>
    <td>Timestamp the cluster agent was updated.</td>
</tr>
<tr>
    <td><CopyableCode code="web_path" /></td>
    <td><code>string</code></td>
    <td>Web path of the cluster agent.</td>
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
    <td><a href="#get"><CopyableCode code="get" /></a></td>
    <td><CopyableCode code="select" /></td>
    <td><a href="#parameter-full_path"><code>full_path</code></a>, <a href="#parameter-name"><code>name</code></a>, <a href="#parameter-host"><code>host</code></a></td>
    <td><a href="#parameter-has_remote_development_enabled"><code>has_remote_development_enabled</code></a>, <a href="#parameter-has_vulnerabilities"><code>has_vulnerabilities</code></a>, <a href="#parameter-has_workspaces_agent_config"><code>has_workspaces_agent_config</code></a></td>
    <td>Find a single cluster agent by name. Generated from the GitLab GraphQL schema field Project.clusterAgent (ClusterAgent).</td>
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
<tr id="parameter-name">
    <td><CopyableCode code="name" /></td>
    <td><code>string</code></td>
    <td>Name of the cluster agent.</td>
</tr>
<tr id="parameter-has_remote_development_enabled">
    <td><CopyableCode code="has_remote_development_enabled" /></td>
    <td><code>boolean</code></td>
    <td>Returns only cluster agents which have been enabled with the remote development feature.</td>
</tr>
<tr id="parameter-has_vulnerabilities">
    <td><CopyableCode code="has_vulnerabilities" /></td>
    <td><code>boolean</code></td>
    <td>Returns only cluster agents which have vulnerabilities.</td>
</tr>
<tr id="parameter-has_workspaces_agent_config">
    <td><CopyableCode code="has_workspaces_agent_config" /></td>
    <td><code>boolean</code></td>
    <td>Returns only cluster agents which have an associated workspaces agent config.</td>
</tr>
</tbody>
</table>

## `SELECT` examples

<Tabs
    defaultValue="get"
    values={[
        { label: 'get', value: 'get' }
    ]}
>
<TabItem value="get">

Find a single cluster agent by name. Generated from the GitLab GraphQL schema field Project.clusterAgent (ClusterAgent).

```sql
SELECT
id,
name,
created_at,
is_receptive,
project,
updated_at,
web_path
FROM gitlab.projects.project_cluster_agent
WHERE full_path = '{{ full_path }}' -- required
AND name = '{{ name }}' -- required
AND host = '{{ host }}' -- optional (defaults to gitlab.com; or set GITLAB_HOST)
AND has_remote_development_enabled = '{{ has_remote_development_enabled }}'
AND has_vulnerabilities = '{{ has_vulnerabilities }}'
AND has_workspaces_agent_config = '{{ has_workspaces_agent_config }}'
;
```
</TabItem>
</Tabs>
