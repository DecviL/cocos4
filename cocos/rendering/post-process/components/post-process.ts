import { EDITOR } from 'internal:constants';
import { property, serializable } from '../../../core/data/class-decorator';
import { ccclass, disallowMultiple, executeInEditMode, help, range, slide, tooltip } from '../../../core/data/decorators';
import { getClassId } from '../../../core/utils/js-typed';
import { Component } from '../../../scene-graph';
import { PostProcessSetting } from './post-process-setting';

@ccclass('cc.PostProcess')
@help('cc.PostProcess')
@disallowMultiple
@executeInEditMode
export class PostProcess extends Component {
    static all: PostProcess[] = [];

    @tooltip('i18n:postprocess.global')
    @property
    @serializable
    global = true;

    @serializable
    protected _shadingScale = 1;

    constructor () {
        super();
    }

    @tooltip('i18n:postprocess.shadingScale')
    @slide
    @range([0.01, 4, 0.01])
    @property
    get shadingScale (): number {
        return this._shadingScale;
    }
    set shadingScale (v) {
        this._shadingScale = v;
        if (EDITOR) {
            setTimeout(() => {
                globalThis.cce.Engine.repaintInEditMode();
            }, 50);
        }
    }

    @tooltip('i18n:postprocess.enableShadingScaleInEditor')
    @property
    @serializable
    enableShadingScaleInEditor = false;

    settings: Map<typeof PostProcessSetting, PostProcessSetting> = new Map();

    addSetting (setting: PostProcessSetting): void {
        this.settings.set(setting.constructor as typeof PostProcessSetting, setting);
    }
    removeSetting (setting: PostProcessSetting): void {
        this.settings.delete(setting.constructor as typeof PostProcessSetting);
    }

    getSetting (ctor: typeof PostProcessSetting): PostProcessSetting | undefined {
        const setting = this.settings.get(ctor);
        if (setting || !EDITOR) {
            return setting;
        }

        // Editor script reloads can leave a live setting with an older constructor.
        const classId = getClassId(ctor, false);
        if (classId) {
            for (const [registered, entry] of this.settings) {
                if (getClassId(registered, false) === classId) {
                    return entry;
                }
            }
        }
        return undefined;
    }

    onEnable (): void {
        PostProcess.all.push(this);
    }
    onDisable (): void {
        const idx = PostProcess.all.indexOf(this);
        if (idx !== -1) {
            PostProcess.all.splice(idx, 1);
        }
    }
}
