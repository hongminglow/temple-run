import { _decorator, Component, DirectionalLight, Node, Vec3, Color } from "cc";

const { ccclass, property } = _decorator;

@ccclass("SunController")
export class SunController extends Component {
	@property(Number)
	rotationSpeed: number = 5; // Slower rotation

	@property(Number)
	maxIntensity: number = 150000; // Much brighter

	@property(Number)
	minIntensity: number = 500; // Very dim at night

	private initialRotation: Vec3;
	private time: number = 0;
	private lightComponent: DirectionalLight;

	start() {
		this.initialRotation = this.node.eulerAngles.clone();
		this.lightComponent = this.node.getComponent(DirectionalLight);

		if (this.lightComponent) {
			// Enhanced sun settings
			this.lightComponent.shadowEnabled = true;
			this.lightComponent.shadowPcf = 3;
			this.lightComponent.shadowDistance = 200;
			this.lightComponent.shadowBias = 0.0001;
			this.lightComponent.shadowNormalBias = 0.03;
			this.lightComponent.colorTemperature = 5500; // Natural sun
			this.lightComponent.useColorTemperature = true;
		}
	}

	update(deltaTime: number) {
		if (!this.lightComponent) return;

		this.time += deltaTime;

		// Rotate sun around Y-axis (day/night cycle)
		const rotation = this.initialRotation.clone();
		rotation.y += this.time * this.rotationSpeed;
		this.node.setRotationFromEuler(rotation);

		// Calculate sun height for intensity
		const sunAngle = (this.time * this.rotationSpeed * Math.PI) / 180;
		const sunHeight = Math.sin(sunAngle);

		// Dramatic lighting based on sun position
		if (sunHeight > 0) {
			// Daytime - bright directional light
			const intensity = this.minIntensity + sunHeight * (this.maxIntensity - this.minIntensity);
			this.lightComponent.illuminance = intensity;

			// Warm color during day
			this.lightComponent.color = new Color(255, 248, 220, 255);
		} else {
			// Nighttime - very dim
			this.lightComponent.illuminance = this.minIntensity;

			// Cool color at night
			this.lightComponent.color = new Color(200, 200, 255, 255);
		}
	}
}
