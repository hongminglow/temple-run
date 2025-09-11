import { _decorator, Component, Sprite, SpriteFrame, log, director, Camera } from "cc";

const { ccclass } = _decorator;

@ccclass("BackgroundSetup")
export class BackgroundSetup extends Component {
	start() {
		this.findBackgroundInScene();
		this.debugCameraVisibility();
	}

	findBackgroundInScene() {
		log("🔍 Searching for Background node in entire scene...");

		// Get the scene root
		const scene = director.getScene();

		// Search recursively for any node named "Background"
		this.searchForBackground(scene);
	}

	searchForBackground(node: any, depth: number = 0) {
		const indent = "  ".repeat(depth);
		log(`${indent}📁 ${node.name} (active: ${node.active}, layer: ${node.layer})`);

		// Check if this is the Background node
		if (node.name === "Background") {
			log(`🎯 FOUND Background node at depth ${depth}!`);

			// Enable the background if it's not active
			if (!node.active) {
				node.active = true;
				log("✅ Background node ENABLED");
			}

			// Fix layer to UI layer
			const UILayer = 33554432; // UI layer
			if (node.layer !== UILayer) {
				node.layer = UILayer;
				log(`✅ Background layer fixed to UI layer: ${UILayer}`);
			}

			// Move background behind buttons
			if (node.position.z >= 0) {
				node.setPosition(node.position.x, node.position.y, -10);
				log("✅ Background moved behind buttons (z: -10)");
			}

			const sprite = node.getComponent(Sprite);
			if (sprite) {
				log("✅ Background has Sprite component");
				log("Sprite Frame UUID:", sprite.spriteFrame?._uuid || "NULL");
				log("Sprite Frame Name:", sprite.spriteFrame?._name || "NULL");
				log("Node position:", node.position);
				log("Node active:", node.active);
				log("Sprite enabled:", sprite.enabled);
				log("Background layer:", node.layer);

				// Set visible color instead of bright red
				sprite.color.set(255, 255, 255, 255);
				log("✅ Background color set to white");
			} else {
				log("❌ Background node has NO Sprite component!");
			}
		}

		// Search children recursively
		for (let i = 0; i < node.children.length; i++) {
			this.searchForBackground(node.children[i], depth + 1);
		}
	}

	debugCameraVisibility() {
		log("🎥 Checking camera visibility settings...");

		const scene = director.getScene();
		this.findAllCameras(scene);
		this.fixCanvasIssue();
		this.debugButtons(); // Add button debugging
	}

	findAllCameras(node: any, depth: number = 0) {
		const indent = "  ".repeat(depth);

		// Check if this node has a Camera component
		const camera = node.getComponent(Camera);
		if (camera) {
			log(`${indent}📹 CAMERA FOUND: ${node.name}`);
			log(`${indent}   ✅ Enabled: ${camera.enabled}`);
			log(`${indent}   ✅ Visibility: ${camera.visibility}`);
			log(`${indent}   ✅ Priority: ${camera.priority}`);
			log(`${indent}   ✅ Clear Flags: ${camera.clearFlags}`);

			// Check if camera can see Background layer (1073741824)
			const backgroundLayer = 1073741824;
			const canSeeBackground = (camera.visibility & backgroundLayer) !== 0;
			log(`${indent}   🎯 Can see Background layer (${backgroundLayer}): ${canSeeBackground}`);

			if (!canSeeBackground) {
				log(`${indent}   🔧 FIXING: Adding Background layer to camera visibility`);
				camera.visibility |= backgroundLayer; // Add Background layer
				log(`${indent}   ✅ Camera visibility updated to: ${camera.visibility}`);
			}
		}

		// Search children recursively
		for (let i = 0; i < node.children.length; i++) {
			this.findAllCameras(node.children[i], depth + 1);
		}
	}

	fixCanvasIssue() {
		log("🔧 Fixing Canvas and Camera priority issues...");

		const scene = director.getScene();

		// Find and enable Canvas
		const canvas = this.findNodeByName(scene, "Canvas");
		if (canvas) {
			log(`Canvas found - Active: ${canvas.active}`);

			if (!canvas.active) {
				canvas.active = true;
				log("✅ Canvas ENABLED");
			}

			// Fix Canvas Camera priority
			const canvasCamera = canvas.getChildByName("Camera");
			if (canvasCamera) {
				const camera = canvasCamera.getComponent(Camera);
				if (camera) {
					log(`Canvas Camera priority before: ${camera.priority}`);
					camera.priority = 10; // Lower priority than the huge number
					camera.clearFlags = 6; // Don't clear color
					log(`✅ Canvas Camera priority set to: ${camera.priority}`);
				}
			}
		}
	}

	findNodeByName(node: any, name: string): any {
		if (node.name === name) return node;

		for (let i = 0; i < node.children.length; i++) {
			const found = this.findNodeByName(node.children[i], name);
			if (found) return found;
		}
		return null;
	}

	debugButtons() {
		log("🔘 Debugging button components...");

		const scene = director.getScene();
		const btnPlay = this.findNodeByName(scene, "BtnPlay");

		if (btnPlay) {
			log("🎯 FOUND BtnPlay button!");
			log("Button active:", btnPlay.active);
			log("Button layer:", btnPlay.layer);
			log("Button position:", btnPlay.position);

			const button = btnPlay.getComponent("cc.Button");
			if (button) {
				log("✅ Button component found");
				log("Button interactable:", button.interactable);
				log("Button enabled:", button.enabled);
				log("Click events count:", button.clickEvents?.length || 0);
			} else {
				log("❌ NO Button component found!");
			}
		} else {
			log("❌ BtnPlay button NOT FOUND!");
		}
	}
}
