import { expect, test, type TestInfo } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setting } from './_settings';

const Root = resolve(__dirname, '../..');

/** Consume the newest built demo binaries, never rebuild the library or use a published package. */
function demoOutput() {
  const vFolders = ['Release', 'Debug'].map(aConfig =>
    join(Root, 'demos', 'TrBlazeUI.Demo.Server', 'bin', aConfig, 'net10.0'));
  vFolders.push(join(Root, 'tests', '.artifacts', 'build', 'bin', 'TrBlazeUI.Demo.Server', 'release'));
  const vAssembly = (aFolder: string) => join(aFolder, 'TrBlazeUI.Components.dll');
  const vBuilt = vFolders.filter(aFolder => existsSync(vAssembly(aFolder)));
  expect(vBuilt, 'Build Demo.Server before running the Razor consumer tests').not.toHaveLength(0);
  return vBuilt.sort((aLeft, aRight) => statSync(vAssembly(aRight)).mtimeMs - statSync(vAssembly(aLeft)).mtimeMs)[0];
}

/** Offline Razor SDK consumer. The C# reference prevents an ignored .razor file from passing. */
function compileConsumer(aInfo: TestInfo, aMarkup: string) {
  const vOutput = demoOutput().replaceAll('&', '&amp;');
  writeFileSync(aInfo.outputPath('Consumer.csproj'), `<Project Sdk="Microsoft.NET.Sdk.Razor">
    <PropertyGroup>
      <TargetFramework>net10.0</TargetFramework>
      <RestoreSources>$(MSBuildProjectDirectory)</RestoreSources>
      <NuGetAudit>false</NuGetAudit>
      <WarningsAsErrors>$(WarningsAsErrors);RZ10012</WarningsAsErrors>
    </PropertyGroup>
    <ItemGroup>
      <FrameworkReference Include="Microsoft.AspNetCore.App" />
      <Reference Include="${vOutput}/TrBlazeUI.Components.dll" />
      <Reference Include="${vOutput}/TrBlazeUI.Primitives.dll" />
      <Reference Include="${vOutput}/TrBlazeUI.Icons.Lucide.dll" />
    </ItemGroup>
  </Project>`);
  writeFileSync(aInfo.outputPath('Probe.razor'), `@namespace Consumer\n${aMarkup}`);
  writeFileSync(aInfo.outputPath('Check.cs'), 'internal sealed class Check : Consumer.Probe { }');
  checkBuild(aInfo.outputDir);
}

function checkBuild(aDirectory: string) {
  const vResult = spawnSync(setting('DOTNET_EXE') || 'dotnet', ['build', 'Consumer.csproj', '-p:CI=true', '--nologo'], {
    cwd: aDirectory, encoding: 'utf8', timeout: 90000,
  });
  if (vResult.error) throw vResult.error;
  const vLog = `${vResult.stdout}\n${vResult.stderr}`;
  expect(vResult.status, vLog).toBe(0);
  expect(vLog).not.toMatch(/\bRZ10012\b/i);
}

/** The demos use named Icon slots; compile the actual wrapper tags with loose sibling content. */
test('REQ-UI-013 IconWrappersCompile', async ({}, aInfo) => {
  test.setTimeout(100000);
  const vProps = readFileSync(join(Root, 'Directory.Build.props'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  expect(vProps).not.toMatch(/<NoWarn\b[^>]*>[^<]*\bRZ10012\b/i);
  compileConsumer(aInfo, `@using TrBlazeUI.Components.Button
@using TrBlazeUI.Components.Alert
@using TrBlazeUI.Icons.Lucide.Components
<Button><ButtonIcon><LucideIcon Name="mail" /></ButtonIcon>Send</Button>
<Alert><AlertIcon><LucideIcon Name="info" /></AlertIcon><AlertTitle>Notice</AlertTitle></Alert>`);
});

/** The toolbar demo uses ToolbarButton; separately verify ordinary Button composition. */
test('REQ-UI-007 ToolbarAcceptsButton', async ({}, aInfo) => {
  test.setTimeout(100000);
  compileConsumer(aInfo, `@using TrBlazeUI.Components.Button
@using TrBlazeUI.Components.Toolbar
<Toolbar AriaLabel="File actions"><Button>Save</Button></Toolbar>`);
});
