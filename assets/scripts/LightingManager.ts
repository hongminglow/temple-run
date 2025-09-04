import { _decorator, Component, director } from "cc";

const { ccclass, property } = _decorator;

@ccclass("LightingManager")
export class LightingManager extends Component {
	@property(Number)
	ambientSkyIllumHDR: number = 20000;

	@property(Number)
	ambientSkyIllum: number = 20000;

	@property({ type: [Number] })
	skyColorHDR: number[] = [1, 1, 1, 0.0520833125];
	@property({ type: [Number] })
	groundAlbedoHDR: number[] = [1, 1, 1, 1];

	start() {
		this.setupSceneLighting();
	}

	setupSceneLighting() {
		const scene = director.getScene();

		if (scene && scene.globals) {
			// Configure ambient lighting
			if (scene.globals.ambient) {
				scene.globals.ambient.skyIllum = this.ambientSkyIllum;
				scene.globals.ambient.skyColorHDR.set(
					this.skyColorHDR[0],
					this.skyColorHDR[1],
					this.skyColorHDR[2],
					this.skyColorHDR[3]
				);
				scene.globals.ambient.groundAlbedoHDR.set(
					this.groundAlbedoHDR[0],
					this.groundAlbedoHDR[1],
					this.groundAlbedoHDR[2],
					this.groundAlbedoHDR[3]
				);
			}

			// Enable shadows
			if (scene.globals.shadows) {
				scene.globals.shadows.enabled = true;
				scene.globals.shadows.shadowColor.set(30, 30, 30, 255);
			}
		}
	}
}
