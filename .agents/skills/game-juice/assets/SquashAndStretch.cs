using System.Collections;
using UnityEngine;

/// <summary>
/// Procedural squash-and-stretch for a visual object. Attach this to a
/// CHILD mesh/sprite, not your collider/physics object — juice animation
/// should never move the thing gameplay code depends on.
///
/// Call Squash() on impact (e.g. landing) or Stretch() on takeoff (e.g.
/// jumping) from code, or from an Animation Event. The shape of the motion
/// is controlled by an AnimationCurve so it can be tuned in the Inspector
/// without touching code — small changes to the curve are what separate
/// stiff motion from something that feels alive.
/// </summary>
public class SquashAndStretch : MonoBehaviour
{
    [Tooltip("Shapes the animation over normalized time 0-1. Default: quick dip then settle.")]
    [SerializeField]
    private AnimationCurve curve = new AnimationCurve(
        new Keyframe(0f, 0f),
        new Keyframe(0.2f, 1f),
        new Keyframe(1f, 0f)
    );

    [SerializeField] private float duration = 0.18f;
    [SerializeField] private float squashAmount = 0.25f;   // wide + short
    [SerializeField] private float stretchAmount = 0.2f;   // tall + thin

    private Vector3 baseScale;
    private Coroutine running;

    private void Awake()
    {
        baseScale = transform.localScale;
    }

    /// <summary>Landing-style squash: briefly wider and shorter, then settles.</summary>
    public void Squash()
    {
        Play(new Vector3(1f + squashAmount, 1f - squashAmount, 1f + squashAmount));
    }

    /// <summary>Takeoff-style stretch: briefly taller and thinner, then settles.</summary>
    public void Stretch()
    {
        Play(new Vector3(1f - stretchAmount, 1f + stretchAmount, 1f - stretchAmount));
    }

    private void Play(Vector3 peakMultiplier)
    {
        if (running != null) StopCoroutine(running);
        running = StartCoroutine(Animate(peakMultiplier));
    }

    private IEnumerator Animate(Vector3 peakMultiplier)
    {
        float t = 0f;
        Vector3 peakScale = Vector3.Scale(baseScale, peakMultiplier);

        while (t < duration)
        {
            t += Time.deltaTime;
            float eval = curve.Evaluate(t / duration);
            transform.localScale = Vector3.LerpUnclamped(baseScale, peakScale, eval);
            yield return null;
        }

        transform.localScale = baseScale;
        running = null;
    }
}
